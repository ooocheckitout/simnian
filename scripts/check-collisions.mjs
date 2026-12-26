// Plays every Step of every Assembly at 60 frames per second and reports Parts that go through each other
// and slot-nuts that never get a bolt.
// Usage: npm run check:collisions [-- <assembly id> [page]]
import { execFile } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { Box3, DoubleSide, Matrix4, Object3D, Ray, Vector3 } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { createServer } from 'vite'

const FRAMES_PER_SECOND = 60
// Millimetres. A thread sits up to 0.6 mm deep in the hole it is cut into.
const TOLERANCE = 0.65
// How far a bolt must go into its slot-nut, in millimetres.
const THREAD_REACH = 1

const [onlyId, onlyPage] = process.argv.slice(2)

// One process per Assembly, so the whole check takes as long as the slowest one.
if (!onlyId) {
  const ids = readdirSync('src/assemblies').filter((id) => existsSync(`src/assemblies/${id}/steps.ts`))
  const codes = await Promise.all(
    ids.map(
      (id) =>
        new Promise((resolve) => {
          execFile(process.execPath, [process.argv[1], id], { maxBuffer: 1e8 }, (error, stdout, stderr) => {
            console.log(stdout + stderr)
            resolve(error ? 1 : 0)
          })
        }),
    ),
  )
  process.exit(Math.max(...codes))
}

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
const load = (path) => server.ssrLoadModule(path)
const { placePart } = await load('/src/scene/placement.ts')
const { createTimeline, partsInStep, partsOnFrame, phaseAt } = await load('/src/scene/timeline.ts')
const { Phase } = await load('/src/assemblies/phases.ts')
const phaseNames = Object.fromEntries(Object.entries(Phase).map(([name, value]) => [value, name]))

const solids = new Map()
function solidOf(geometry) {
  let solid = solids.get(geometry)
  if (solid) return solid
  const copy = geometry.index ? geometry.toNonIndexed() : geometry.clone()
  copy.computeBoundingBox()
  const { array } = copy.getAttribute('position')
  const edges = new Map()
  const keyOf = (i) => [0, 1, 2].map((axis) => Math.round(array[i * 3 + axis] * 1e3)).join()
  for (let i = 0; i < array.length / 3; i += 3) {
    for (const [a, b] of [[i, i + 1], [i + 1, i + 2], [i + 2, i]]) {
      const [first, second] = [keyOf(a), keyOf(b)]
      if (first === second) continue
      edges.set(first < second ? `${first}|${second}` : `${second}|${first}`, [
        new Vector3().fromArray(array, a * 3),
        new Vector3().fromArray(array, b * 3),
      ])
    }
  }
  solid = {
    id: solids.size,
    box: copy.boundingBox,
    edges: [...edges.values()],
    bvh: new MeshBVH(copy),
  }
  solids.set(geometry, solid)
  return solid
}

const PROBE = new Vector3(0.5377, 0.6893, 0.4856).normalize()
const ray = new Ray()

// Counts faces that open minus faces that close, so overlapping pieces of one merged Part work.
function isInside(solid, point) {
  ray.origin.copy(point)
  ray.direction.copy(PROBE)
  let depth = 0
  for (const hit of solid.bvh.raycast(ray, DoubleSide)) {
    depth += Math.sign(hit.face.normal.dot(PROBE))
  }
  return depth > 0
}

const start = new Vector3()
const end = new Vector3()
const sample = new Vector3()
const nearest = {}

/** How deep the edges of one solid go into another, in millimetres. */
function edgeDepth(solid, toOther, other) {
  let deepest = 0
  const edgeBox = new Box3()
  for (const [from, to] of solid.edges) {
    start.copy(from).applyMatrix4(toOther)
    end.copy(to).applyMatrix4(toOther)
    if (!edgeBox.makeEmpty().expandByPoint(start).expandByPoint(end).intersectsBox(other.box)) continue
    const length = start.distanceTo(end)
    ray.origin.copy(start)
    ray.direction.copy(end).sub(start).divideScalar(length)
    const stops = [0, length]
    for (const { distance } of other.bvh.raycast(ray, DoubleSide)) {
      if (distance < length) stops.push(distance)
    }
    stops.sort((a, b) => a - b)
    const direction = ray.direction.clone()
    for (let i = 1; i < stops.length; i++) {
      const span = stops[i] - stops[i - 1]
      if (span < 1e-3) continue
      const at = (share) => sample.copy(start).addScaledVector(direction, stops[i - 1] + span * share)
      if (!isInside(other, at(0.5))) continue
      for (const share of [0.001, 0.25, 0.5, 0.75, 0.999]) {
        other.bvh.closestPointToPoint(at(share), nearest)
        deepest = Math.max(deepest, nearest.distance)
      }
    }
  }
  return deepest
}

const depths = new Map()
function overlap(a, b) {
  const relative = b.inverse.clone().multiply(a.matrix)
  const key = `${a.solid.id},${b.solid.id},${relative.elements.map((value) => Math.round(value * 1e3)).join()}`
  let depth = depths.get(key)
  if (depth === undefined) {
    depth = Math.max(
      edgeDepth(a.solid, relative, b.solid),
      edgeDepth(b.solid, relative.clone().invert(), a.solid),
    )
    depths.set(key, depth)
  }
  return { depth, key }
}

const probe = new Object3D()
function poseOf(part, timeline, progress) {
  placePart(probe, part, timeline, progress)
  probe.updateMatrix()
  const solid = solidOf(part.geometry)
  const matrix = probe.matrix.clone()
  return {
    part,
    solid,
    matrix,
    inverse: matrix.clone().invert(),
    box: solid.box.clone().applyMatrix4(matrix).expandByScalar(-TOLERANCE / 2),
    key: matrix.elements.map((value) => value.toFixed(3)).join(),
  }
}

function checkStep(parts, shown, step, reported) {
  const timeline = createTimeline(parts, step.page)
  const frames = Math.ceil(timeline.seconds * FRAMES_PER_SECOND)
  const found = new Map()
  let previous = []
  for (let frame = 0; frame <= frames; frame++) {
    const progress = frames ? frame / frames : 1
    const poses = shown.map((part) => poseOf(part, timeline, progress))
    const moved = poses.map((pose, i) => pose.key !== previous[i]?.key)
    for (let i = 0; i < poses.length; i++) {
      for (let j = i + 1; j < poses.length; j++) {
        if (!moved[i] && !moved[j]) continue
        if (!poses[i].box.intersectsBox(poses[j].box)) continue
        const { depth, key: contact } = overlap(poses[i], poses[j])
        if (depth <= TOLERANCE) continue
        // Later Steps keep the contact, so only the Step that makes it reports it.
        const since = `${shown[i].page},${contact}`
        if ((reported.get(since) ?? step.page) !== step.page) continue
        reported.set(since, step.page)
        const names = [poses[i], poses[j]].map(({ part }) => `${part.partNumber}@${part.page}`)
        const phase = phaseNames[phaseAt(timeline, Math.min(progress, 0.99999))] ?? '-'
        const key = names.sort().join(' x ')
        const entry = found.get(key) ?? { depth: 0, from: progress, to: progress, pairs: new Set(), phases: new Set() }
        entry.phases.add(phase)
        entry.depth = Math.max(entry.depth, depth)
        entry.to = progress
        entry.pairs.add(`${i},${j}`)
        found.set(key, entry)
      }
    }
    previous = poses
  }
  return { frames, found }
}

// A checker that finds nothing proves nothing, so first make it find known overlaps.
{
  const { box, profile } = { ...(await load('/src/scene/primitives.ts')), ...(await load('/src/scene/hardware.ts')) }
  const at = (geometry, x, y = 0) => poseOf({ geometry, position: new Vector3(x, y, 0), rotation: probe.quaternion.clone().identity() }, createTimeline([], 0), 1)
  const depthOf = (a, b) => Math.round(overlap(a, b).depth * 10) / 10
  const rail = at(profile(40, 100), 0)
  const results = [
    depthOf(at(box(10, 10, 10), 0), at(box(10, 10, 10), 7)),
    depthOf(at(box(10, 10, 10), 0), at(box(10, 10, 10), 10)),
    depthOf(at(box(2, 2, 2), 0), at(box(10, 10, 10), 0)),
    depthOf(rail, at(box(30, 4, 4), 30)),
    depthOf(rail, at(box(10, 4, 4), 18)),
  ]
  if (results.join() !== '3,0,4,0,0') throw new Error(`The self-check failed: ${results}`)
}

let total = 0
const { assemblies } = await load('/src/assemblies/index.ts')
const { slotNut } = await load('/src/scene/hardware.ts')

/** Slot-nuts whose thread nothing reaches once the Assembly is built. */
function emptyNuts(parts) {
  const timeline = createTimeline(parts, Infinity)
  const poses = parts.map((part) => poseOf(part, timeline, 1))
  const nuts = poses.filter(({ part }) => part.geometry === slotNut)
  return nuts.filter(({ matrix }) => {
    const thread = new Vector3(0, -THREAD_REACH, 0).applyMatrix4(matrix)
    return !poses.some(
      ({ part, solid, inverse, box }) =>
        part.geometry !== slotNut &&
        box.containsPoint(thread) &&
        isInside(solid, thread.clone().applyMatrix4(inverse)),
    )
  })
}
for (const assembly of assemblies) {
  if (onlyId && assembly.id !== onlyId) continue
  const parts = await assembly.loadModel()
  for (const { part } of emptyNuts(parts)) {
    total++
    console.log(`FAIL ${assembly.id} page ${part.page}: no bolt in ${part.partNumber} at ${part.position.toArray().map(Math.round)}`)
  }
  const reported = { guide: new Map(), showcase: new Map() }
  for (const step of assembly.steps) {
    if (step.isFinished || (onlyPage && step.page !== Number(onlyPage))) continue
    const { frames, found } = checkStep(parts, partsInStep(parts, step), step, reported.guide)
    const showcase = checkStep(parts, partsOnFrame(parts, step.page), step, reported.showcase).found
    for (const [key, entry] of showcase) if (!found.has(key)) found.set(`${key} (home page)`, entry)
    total += found.size
    console.log(`${found.size ? 'FAIL' : 'ok  '} ${assembly.id} page ${step.page}, ${frames + 1} frames`)
    for (const [key, { depth, from, to, pairs, phases }] of [...found].sort((a, b) => b[1].depth - a[1].depth)) {
      console.log(
        `       ${depth.toFixed(1).padStart(5)} mm  ${key}, ${pairs.size} pairs, ${[...phases].join('+')}, progress ${from.toFixed(2)} to ${to.toFixed(2)}`,
      )
    }
  }
}
await server.close()
console.log(total ? `${total} problems` : 'No problems')
process.exit(total ? 1 : 0)
