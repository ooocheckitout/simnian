import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Matrix4,
  Path,
  Quaternion,
  Shape,
  ShapeUtils,
  Vector2,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point2 = [x: number, y: number]
export type Hole = [x: number, y: number, radius: number]

export const X = new Vector3(1, 0, 0)
export const Y = new Vector3(0, 1, 0)
export const Z = new Vector3(0, 0, 1)

export const vector = (x: number, y: number, z: number) => new Vector3(x, y, z)
export const negate = (direction: Vector3) => direction.clone().negate()
export const scale = (direction: Vector3, distance: number) =>
  direction.clone().multiplyScalar(distance)
export const move = (point: Vector3, direction: Vector3, distance: number) =>
  point.clone().addScaledVector(direction, distance)

const basis = (x: Vector3, y: Vector3) =>
  new Matrix4().makeBasis(x, y, x.clone().cross(y))
export const rotationFromAxes = (x: Vector3, y: Vector3) =>
  new Quaternion().setFromRotationMatrix(basis(x, y))
export const rotationFromUp = (direction: Vector3) =>
  new Quaternion().setFromUnitVectors(Y, direction)

const toVectors = (points: Point2[]) => points.map(([x, y]) => new Vector2(x, y))

export const polygon = (points: Point2[]) => new Shape(toVectors(points))
export const rectangle = (x0: number, y0: number, x1: number, y1: number): Point2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]
export const disc = (radius: number) => new Shape().absarc(0, 0, radius, 0, Math.PI * 2, false)

export function cut(shape: Shape, points: Point2[]) {
  shape.holes.push(new Path(toVectors(points)))
  return shape
}

export function drill(shape: Shape, ...holes: Hole[]) {
  for (const [x, y, radius] of holes) {
    shape.holes.push(new Path().absarc(x, y, radius, 0, Math.PI * 2, true))
  }
  return shape
}

const extrudeForward = (shape: Shape, depth: number) =>
  new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 })

export const extrude = (shape: Shape, depth: number) =>
  extrudeForward(shape, depth).translate(0, 0, -depth / 2)

/** Turns a geometry so that its X and Y point along these directions. */
export const orient = (
  geometry: BufferGeometry,
  x: Vector3,
  y: Vector3,
  origin = vector(0, 0, 0),
) => geometry.applyMatrix4(basis(x, y).setPosition(origin))

export const extrudeAlong = (
  shape: Shape,
  depth: number,
  x: Vector3,
  y: Vector3,
  origin = vector(0, 0, 0),
) => orient(extrudeForward(shape, depth), x, y, origin)

const CURVE_SEGMENTS = 8

/**
 * Extrudes a shape in layers and moves the points of each layer.
 * Two layers at one height make a shoulder.
 */
export function extrudeLayers(
  shape: Shape,
  heights: number[],
  place: (x: number, y: number, layer: number) => Point2,
) {
  const steps = heights.length - 1
  const geometry = new ExtrudeGeometry(shape, {
    depth: steps,
    steps,
    bevelEnabled: false,
    curveSegments: CURVE_SEGMENTS,
  })
  const positions = geometry.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    const layer = Math.round(positions.getZ(i))
    const [x, y] = place(positions.getX(i), positions.getY(i), layer)
    positions.setXYZ(i, x, y, heights[layer]!)
  }
  // The end faces need new triangles, because the old ones can fold over when a hole changes size.
  const walls = geometry.groups[1]!
  const points = [
    ...endFace(shape, (x, y) => place(x, y, 0), heights[0]!, -1),
    ...endFace(shape, (x, y) => place(x, y, steps), heights[steps]!, 1),
    ...positions.array.slice(walls.start * 3, (walls.start + walls.count) * 3),
  ]
  const layered = new BufferGeometry()
  layered.setAttribute('position', new Float32BufferAttribute(points, 3))
  // Unused, but merge needs the same attributes on every geometry.
  layered.setAttribute('uv', new Float32BufferAttribute(new Float32Array((points.length / 3) * 2), 2))
  layered.computeVertexNormals()
  return layered
}

function endFace(shape: Shape, place: (x: number, y: number) => Point2, height: number, facing: Face) {
  const { shape: outline, holes } = shape.extractPoints(CURVE_SEGMENTS)
  const placed = [outline, ...holes].map((loop) => loop.map(({ x, y }) => new Vector2(...place(x, y))))
  const [placedOutline, ...placedHoles] = placed
  const triangles = ShapeUtils.triangulateShape(placedOutline!, placedHoles)
  const corners = placed.flat()
  return triangles.flatMap((triangle) => {
    const loop = triangle.map((index) => corners[index]!)
    if (ShapeUtils.area(loop) * facing < 0) loop.reverse()
    return loop.flatMap(({ x, y }) => [x, y, height])
  })
}

/** The front of a plate faces its local Z, the back faces away from it. */
export type Face = 1 | -1

/** A hole through a plate, with optional room for a bolt head. */
export interface Bore {
  x: number
  y: number
  radius: number
  /** Turns the hole into a slot along X. */
  slotLength?: number
  sink?: { face: Face; radius: number; depth: number; isCone: boolean }
}

export const hole = (x: number, y: number, radius = 4.5): Bore => ({ x, y, radius })

export const counterbore = (
  x: number,
  y: number,
  face: Face,
  radius: number,
  depth: number,
): Bore => ({ ...hole(x, y), sink: { face, radius, depth, isCone: false } })

/** Fits the head of `flatBolt`. */
export const countersink = (x: number, y: number, face: Face, slotLength = 0): Bore => ({
  ...hole(x, y, 4.3),
  slotLength,
  sink: { face, radius: 8.2, depth: 4.5, isCone: true },
})

/** A plate, centred like `extrude`. All sinks on one face share a depth. */
export function plate(shape: Shape, thickness: number, bores: Bore[]) {
  const widest = ({ radius, sink }: Bore) => Math.max(radius, sink?.radius ?? 0)
  for (const bore of bores) {
    const half = (bore.slotLength ?? 0) / 2
    const path = new Path()
    path.absarc(bore.x + half, bore.y, widest(bore), -Math.PI / 2, Math.PI / 2, false)
    path.absarc(bore.x - half, bore.y, widest(bore), Math.PI / 2, (Math.PI * 3) / 2, false)
    shape.holes.push(path)
  }
  const depthOn = (face: Face) =>
    Math.min(thickness, Math.max(0, ...bores.map(({ sink }) => (sink?.face === face ? sink.depth : 0))))
  const back = depthOn(-1) - thickness / 2
  const front = thickness / 2 - depthOn(1)
  const heights = [-thickness / 2, back, back, front, front, thickness / 2]

  const radiusAt = ({ radius, sink }: Bore, layer: number) => {
    if (!sink) return radius
    const fromFace = sink.face === 1 ? 5 - layer : layer
    if (fromFace === 0) return sink.radius
    if (!sink.isCone) return fromFace === 1 ? sink.radius : radius
    // A thin plate ends before the cone does.
    const share = Math.min(1, thickness / sink.depth)
    return sink.radius + (radius - sink.radius) * share
  }
  return extrudeLayers(shape, heights, (x, y, layer) => {
    for (const bore of bores) {
      const half = (bore.slotLength ?? 0) / 2
      const centerX = bore.x + Math.max(-half, Math.min(half, x - bore.x))
      if (Math.abs(Math.hypot(x - centerX, y - bore.y) - widest(bore)) > 1e-3) continue
      const ratio = radiusAt(bore, layer) / widest(bore)
      return [centerX + (x - centerX) * ratio, bore.y + (y - bore.y) * ratio]
    }
    return [x, y]
  })
}

export const box = (width: number, height: number, depth: number) =>
  new BoxGeometry(width, height, depth)

export const cylinder = (radius: number, height: number, y: number, segments: number) =>
  new CylinderGeometry(radius, radius, height, segments).translate(0, y, 0)

export const merge = (geometries: BufferGeometry[]) =>
  mergeGeometries(
    geometries.map((geometry) => (geometry.index ? geometry.toNonIndexed() : geometry)),
  )
