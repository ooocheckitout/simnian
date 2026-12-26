import {
  Box3,
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  type BufferGeometry,
  type EdgesGeometry,
  type MeshStandardMaterial,
  type Vector3,
} from 'three'
import { PHASE_DETAILS, Phase } from '../assemblies/phases'
import type { Assembly, Part, Step } from '../assemblies/types'
import type { View } from './closeUp'
import { placePart } from './placement'
import { X, move, vector } from './primitives'
import { CURRENT_MATERIAL, FINISH_MATERIALS, createPartMesh, edgesOf, finishOf } from './studio'
import { createTimeline, docksOn, partsInStep, partsOnFrame, type Timeline } from './timeline'

const DIMENSION_WIDTH = 7
const DIMENSION_TICK = 60
const DIMENSION_MATERIAL = new MeshBasicMaterial({
  color: '#15171a',
  depthTest: false,
  transparent: true,
})

function createRuler() {
  const ruler = new Mesh(new BoxGeometry(1, 1, 1), DIMENSION_MATERIAL)
  ruler.renderOrder = 9
  ruler.visible = false
  return ruler
}

export interface Pose {
  /** Hides the Parts of this Step that move in a later Phase. */
  upTo?: Phase
  /** Marks only the Parts that move in this Phase. */
  markedPhase?: Phase
  /** Marks only the Parts with this Part Number. */
  markedPartNumber?: string
  /** Seat gap in millimetres, for assemblies with adjustable seat rails. */
  seatGap?: number
}

const partBox = new Box3()

/** How far the whole Model is turned around its X axis in this Step. */
export const turnAngle = ({ isFlipped, isOnItsSide }: Step) =>
  isFlipped ? Math.PI : isOnItsSide ? -Math.PI / 2 : 0

const facingOf = (part: Part) => part.slotEntry?.normal ?? part.approach?.clone().normalize()

const minBy = <T>(items: T[], score: (item: T) => number) =>
  items.reduce((best, item) => (score(item) < score(best) ? item : best))

/** All the Parts of one Assembly, ready to be posed at any Step. */
export class AssemblyModel {
  readonly assembly: Assembly
  readonly parts: Part[]
  readonly pivot = new Group()
  readonly timelines: Timeline[]
  readonly finishedBox: Box3
  readonly dimensionCenter = vector(0, 0, 0)

  /** What poseBuild plays: the Steps that change something on the frame, with the Parts to show. */
  private readonly buildSteps: { stepNumber: number; shown: Set<Part> }[]
  private readonly shownInStep: Set<Part>[]

  private readonly group = new Group()
  private readonly probe = new Object3D()
  private readonly rendered: {
    part: Part
    mesh: Mesh<BufferGeometry, MeshStandardMaterial>
    material: MeshStandardMaterial
  }[]
  private readonly rulers = [createRuler(), createRuler(), createRuler()] as const
  private readonly edges = new Map<BufferGeometry, EdgesGeometry>()

  static async load(assembly: Assembly) {
    return new AssemblyModel(assembly, await assembly.loadModel())
  }

  private constructor(assembly: Assembly, parts: Part[]) {
    this.assembly = assembly
    this.parts = parts
    this.pivot.position.y = assembly.flipAxisHeight
    this.group.position.y = -assembly.flipAxisHeight
    this.pivot.add(this.group)
    this.timelines = assembly.steps.map((step) =>
      createTimeline(parts, step.isFinished ? Infinity : step.page),
    )
    this.shownInStep = assembly.steps.map((step) => new Set(partsInStep(parts, step)))
    this.buildSteps = assembly.steps.flatMap((step, index) => {
      const shown = partsOnFrame(parts, step.page)
      const hasWork = !step.isFinished && shown.some((part) => this.isCurrent(part, step))
      return hasWork ? [{ stepNumber: index + 1, shown: new Set(shown) }] : []
    })
    this.rendered = parts.map((part) => {
      let edges = this.edges.get(part.geometry)
      if (!edges) {
        part.geometry.computeBoundingBox()
        edges = edgesOf(part.geometry)
        this.edges.set(part.geometry, edges)
      }
      const finish = finishOf(assembly, part.partNumber)
      const mesh = createPartMesh(part.geometry, finish, edges)
      this.group.add(mesh)
      return { part, mesh, material: FINISH_MATERIALS[finish] }
    })
    this.group.add(...this.rulers)
    const finished = createTimeline(parts, Infinity)
    this.finishedBox = new Box3()
    for (const part of parts) this.finishedBox.union(this.boxOfPart(part, finished, 1))
  }

  /** Where poseBuild is in the middle of this Step, or of the next one that changes the frame. */
  buildPosition(stepNumber: number) {
    const index = this.buildSteps.findIndex((step) => step.stepNumber >= stepNumber)
    return index < 0 ? 1 : (index + 0.45) / this.buildSteps.length
  }

  step(stepNumber: number): Step {
    return this.assembly.steps[stepNumber - 1]!
  }

  timeline(stepNumber: number) {
    return this.timelines[stepNumber - 1]!
  }

  /** Space the Step takes up in the world at each Progress. */
  boxOfStep(stepNumber: number, progresses: number[]) {
    const step = this.step(stepNumber)
    const timeline = this.timeline(stepNumber)
    const box = new Box3()
    for (const part of this.parts) {
      if (!this.shownInStep[stepNumber - 1]!.has(part)) continue
      for (const progress of progresses) box.union(this.boxOfPart(part, timeline, progress))
    }
    if (box.isEmpty()) return this.finishedBox.clone()
    if (!turnAngle(step)) return box
    return new Box3().setFromPoints([this.toWorld(box.min, step), this.toWorld(box.max, step)])
  }

  /** Puts every Part where it is at this moment of the Step. */
  poseStep(stepNumber: number, progress: number, pose: Pose = {}) {
    const step = this.step(stepNumber)
    const timeline = this.timeline(stepNumber)
    const { upTo, markedPhase, markedPartNumber, seatGap } = pose
    for (const { part, mesh, material } of this.rendered) {
      const isOwn = part.page === step.page
      mesh.visible =
        this.shownInStep[stepNumber - 1]!.has(part) &&
        !(upTo !== undefined && isOwn && (part.phase ?? 0) > upTo)
      if (!mesh.visible) continue
      placePart(mesh, part, timeline, step.isFinished ? 1 : progress)
      if (seatGap !== undefined && this.assembly.seatRailPages?.includes(part.page)) {
        mesh.position.z += (Math.sign(part.position.z) * (seatGap - this.modelledSeatGap)) / 2
      }
      const isMarked =
        markedPhase !== undefined
          ? isOwn && part.phase === markedPhase
          : markedPartNumber
            ? isOwn && part.partNumber === markedPartNumber
            : this.isCurrent(part, step)
      mesh.material = isMarked && !step.isFinished ? CURRENT_MATERIAL : material
    }
  }

  /**
   * Puts the Parts in place for a build from the first Part (0) to the last (1).
   * Subassemblies stay out of sight until they dock.
   */
  poseBuild(position: number) {
    this.showDimension(undefined)
    const at = this.buildSteps.length * position
    const index = Math.min(this.buildSteps.length - 1, Math.floor(at))
    const { stepNumber, shown } = this.buildSteps[index]!
    const step = this.step(stepNumber)
    const progress = Math.min(1, (at - index) * 1.25)
    for (const { part, mesh, material } of this.rendered) {
      mesh.visible = shown.has(part)
      mesh.material = position < 1 && this.isCurrent(part, step) ? CURRENT_MATERIAL : material
      placePart(mesh, part, this.timeline(stepNumber), progress)
    }
  }

  showDimension(stepNumber?: number, seatGap?: number) {
    const step = stepNumber ? this.step(stepNumber) : undefined
    const dimension = step?.dimension
    for (const ruler of this.rulers) ruler.visible = !!dimension
    if (!dimension) return false

    const from = vector(...dimension.from)
    const to = vector(...dimension.to)
    if (step.isFinished && seatGap !== undefined) {
      from.z = -seatGap / 2
      to.z = seatGap / 2
    }
    const length = from.distanceTo(to)
    const span = to.clone().sub(from)
    const axis = (['x', 'y', 'z'] as const).reduce((longest, candidate) =>
      Math.abs(span[candidate]) > Math.abs(span[longest]) ? candidate : longest,
    )
    const [bar, start, end] = this.rulers
    this.dimensionCenter.copy(from).lerp(to, 0.5)
    bar.position.copy(this.dimensionCenter)
    bar.scale.setScalar(DIMENSION_WIDTH)[axis] = length
    start.position.copy(from)
    end.position.copy(to)
    for (const tick of [start, end]) {
      tick.scale.setScalar(DIMENSION_WIDTH)[axis === 'x' ? 'z' : 'x'] = DIMENSION_TICK
    }
    return true
  }

  /** Height of the lowest visible Part as posed now. The floor stays under it. */
  lowestPoint() {
    this.pivot.updateMatrixWorld()
    let lowest = Infinity
    for (const { part, mesh } of this.rendered) {
      if (!mesh.visible) continue
      partBox.copy(part.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld)
      lowest = Math.min(lowest, partBox.min.y)
    }
    return Number.isFinite(lowest) ? lowest : this.finishedBox.min.y
  }

  localToWorld(point: Vector3) {
    return this.group.localToWorld(point.clone())
  }

  /** Where a close-up camera should stand to see one Part of the Phase. */
  closeUpView(stepNumber: number, phase: Phase): View | undefined {
    const step = this.step(stepNumber)
    const viewDirection = vector(...step.viewDirection).normalize()
    const towardsViewer = this.turnBack(viewDirection, step)
    const moving = this.parts.filter((part) => part.page === step.page && part.phase === phase)
    const facing = moving.filter((part) => (facingOf(part)?.dot(towardsViewer) ?? 0) > 0.15)
    const candidates = facing.length ? facing : moving
    if (!candidates.length) return

    const eye = viewDirection.clone().multiplyScalar(3000)
    const part = minBy(candidates, (candidate) =>
      this.toWorld(candidate.position, step).distanceTo(eye),
    )
    const normal = facingOf(part)
    if (!normal) return

    const isBelowDeck =
      step.hasCloseUpFromBelow || phase === Phase.InsideWashers || phase === Phase.LockNuts
    const lean = isBelowDeck ? vector(-0.35, -0.8, 0) : towardsViewer.multiplyScalar(0.75)
    const direction = this.turn(lean.addScaledVector(normal, 0.75), step).normalize()
    placePart(this.probe, part, this.timeline(stepNumber), 1)
    const target = this.toWorld(move(this.probe.position, normal, part.slotEntry ? 12 : 45), step)
    return { target, position: move(target, direction, part.slotEntry ? 200 : 380) }
  }

  hasCloseUp(phase: Phase) {
    return PHASE_DETAILS[phase].hasCloseUp
  }

  dispose() {
    this.pivot.removeFromParent()
    for (const [geometry, edges] of this.edges) {
      geometry.dispose()
      edges.dispose()
    }
    for (const ruler of this.rulers) ruler.geometry.dispose()
  }

  private get modelledSeatGap() {
    const dimension = this.assembly.steps.at(-1)!.dimension
    return dimension ? Math.abs(dimension.to[2] - dimension.from[2]) : 0
  }

  private isCurrent(part: Part, step: Step) {
    return part.page === step.page || docksOn(part, step.page)
  }

  private boxOfPart(part: Part, timeline: Timeline, progress: number) {
    placePart(this.probe, part, timeline, progress)
    this.probe.updateMatrix()
    return part.geometry.boundingBox!.clone().applyMatrix4(this.probe.matrix)
  }

  private toWorld(point: Vector3, step: Step) {
    const axisHeight = this.assembly.flipAxisHeight
    const turned = this.turn(vector(point.x, point.y - axisHeight, point.z), step)
    return turned.setY(turned.y + axisHeight)
  }

  /** Turns a direction from the Model into the world. */
  private turn(direction: Vector3, step: Step) {
    return direction.clone().applyAxisAngle(X, turnAngle(step))
  }

  /** Turns a direction from the world into the Model. */
  private turnBack(direction: Vector3, step: Step) {
    return direction.clone().applyAxisAngle(X, -turnAngle(step))
  }
}
