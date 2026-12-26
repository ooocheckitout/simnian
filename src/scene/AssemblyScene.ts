import {
  BufferGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { PHASE_DETAILS, Phase } from '../assemblies/phases'
import type { Assembly, Dimension, Part, Step } from '../assemblies/types'
import { layoutCallouts, type CalloutLayout, type Obstacle } from './callouts'
import { frameOutline, type Corner, type View } from './framing'
import { placePart } from './placement'
import { X, Z, move, vector } from './primitives'
import { CLOSE_UP_MARGIN, closeUpSize, isCompact, toPixels, type Stage } from './stage'
import { createTimeline, phaseAt, type Timeline } from './timeline'

export interface SceneState {
  progress: number
  phase?: Phase
  isOrbiting: boolean
  callouts: {
    partNumber: string
    labelX: number
    labelY: number
    anchorX: number
    anchorY: number
  }[]
  dimension?: { x: number; y: number }
  closeUp?: { left: number; top: number; size: number }
}

interface RenderedPart {
  part: Part
  mesh: Mesh<BufferGeometry, MeshLambertMaterial>
  edges: LineSegments<EdgesGeometry, LineBasicMaterial>
}

const COLORS = {
  paper: '#f4f6f4',
  ink: '#1d2320',
  metal: '#cfd5d2',
  current: '#4fb866',
  highlight: '#f2a33a',
}
const FIELD_OF_VIEW = 28
const EDGE_ANGLE = 35
const REPLAY_DELAY = 1100
const CAMERA_EASE = 160
const DIMENSION_TICK = 25

const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

const createCamera = () => new PerspectiveCamera(FIELD_OF_VIEW, 1, 10, 20000)

const solid = (color: string) =>
  new MeshLambertMaterial({
    color,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })

const centerOf = (geometry: BufferGeometry, object: Object3D) =>
  geometry
    .boundingBox!.getCenter(new Vector3())
    .applyQuaternion(object.quaternion)
    .add(object.position)

const facingOf = (part: Part) => part.slotEntry?.normal ?? part.approach?.clone().normalize()

const minBy = <T>(items: T[], score: (item: T) => number) =>
  items.reduce((best, item) => (score(item) < score(best) ? item : best))

const dimensionMidpoint = ({ from, to }: Dimension) =>
  vector(...from).lerp(vector(...to), 0.5)

export class AssemblyScene {
  private readonly renderer: WebGLRenderer
  private readonly controls: OrbitControls
  private readonly scene = new Scene()
  private readonly camera = createCamera()
  private readonly closeUpCamera = createCamera()
  private readonly flipPivot = new Group()
  private readonly model = new Group()
  private readonly probe = new Object3D()
  private readonly parts: Part[]
  private readonly rendered: RenderedPart[]
  private readonly flipAxisHeight: number
  private readonly onUpdate: (state: SceneState) => void

  private readonly materials = {
    placed: solid(COLORS.metal),
    current: solid(COLORS.current),
    highlight: solid(COLORS.highlight),
    faded: new MeshLambertMaterial({
      color: COLORS.metal,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
  }
  private readonly edgeMaterials = {
    solid: new LineBasicMaterial({ color: COLORS.ink }),
    faded: new LineBasicMaterial({ color: COLORS.ink, transparent: true, opacity: 0.1 }),
  }
  private readonly dimensionLine = new LineSegments(
    new BufferGeometry(),
    new LineBasicMaterial({ color: COLORS.ink, depthTest: false }),
  )

  private stage: Stage
  private step: Step
  private timeline: Timeline
  private progress = 0
  private playAt?: number
  private lastFrameAt = 0
  private phase?: Phase
  private highlightedPartNumber?: string
  private goal?: View
  private closeUp?: View
  private closeUpCorner: Corner = 'right'
  private callouts: CalloutLayout[] = []
  private isOrbiting = false
  private needsRender = true

  constructor(
    canvas: HTMLCanvasElement,
    assembly: Assembly,
    parts: Part[],
    step: Step,
    stage: Stage,
    onUpdate: (state: SceneState) => void,
  ) {
    this.parts = parts
    this.step = step
    this.stage = stage
    this.timeline = createTimeline(parts, step.page)
    this.flipAxisHeight = assembly.flipAxisHeight
    this.onUpdate = onUpdate

    this.renderer = new WebGLRenderer({ canvas, antialias: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.addEventListener('start', () => {
      this.goal = undefined
      this.isOrbiting = true
      this.needsRender = true
    })
    this.controls.addEventListener('end', () => {
      this.isOrbiting = false
      this.updateCallouts(this.camera)
      this.needsRender = true
    })

    const sun = new DirectionalLight('#ffffff', 1.6)
    sun.position.set(-500, 1200, 900)
    this.scene.background = new Color(COLORS.paper)
    this.scene.add(this.flipPivot, new HemisphereLight('#ffffff', '#9aa39e', 2.2), sun)
    this.flipPivot.position.y = this.flipAxisHeight
    this.model.position.y = -this.flipAxisHeight
    this.flipPivot.add(this.model)
    this.dimensionLine.renderOrder = 9
    this.model.add(this.dimensionLine)
    this.rendered = this.createRenderedParts()

    this.applyStageSize()
    this.setStep(step)
    this.jumpToGoal()
    this.renderer.setAnimationLoop(this.tick)
  }

  setStep(step: Step) {
    this.step = step
    this.timeline = createTimeline(this.parts, step.isFinished ? Infinity : step.page)
    this.phase = undefined
    this.highlightedPartNumber = undefined
    this.paint()
    this.frameStep()
    this.aimCloseUp()
    this.updateDimensionLine()
    this.updateCallouts(this.goalCamera())
    this.replay()
  }

  setHighlight(partNumber?: string) {
    this.highlightedPartNumber = partNumber
    this.paint()
  }

  replay() {
    const isStill = prefersReducedMotion || this.step.isFinished
    this.progress = isStill ? 1 : 0
    this.playAt = isStill ? undefined : performance.now() + REPLAY_DELAY
    this.needsRender = true
  }

  seek(progress: number) {
    this.playAt = undefined
    this.progress = progress
    this.needsRender = true
  }

  resize(stage: Stage) {
    this.stage = stage
    this.applyStageSize()
    this.frameStep()
    this.updateCallouts(this.goalCamera())
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.controls.dispose()
    for (const { mesh, edges } of this.rendered) {
      mesh.geometry.dispose()
      edges.geometry.dispose()
    }
    this.dimensionLine.geometry.dispose()
    this.renderer.dispose()
  }

  private createRenderedParts() {
    const edgeGeometries = new Map<BufferGeometry, EdgesGeometry>()
    return this.parts.map((part): RenderedPart => {
      const { geometry } = part
      let edgeGeometry = edgeGeometries.get(geometry)
      if (!edgeGeometry) {
        edgeGeometry = new EdgesGeometry(geometry, EDGE_ANGLE)
        edgeGeometries.set(geometry, edgeGeometry)
        geometry.computeBoundingBox()
      }
      const mesh = new Mesh(geometry, this.materials.placed)
      const edges = new LineSegments(edgeGeometry, this.edgeMaterials.solid)
      mesh.add(edges)
      this.model.add(mesh)
      return { part, mesh, edges }
    })
  }

  private applyStageSize() {
    const { width, height } = this.stage
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    const compact = isCompact(this.stage)
    this.edgeMaterials.solid.transparent = compact
    this.edgeMaterials.solid.opacity = compact ? 0.6 : 1
    this.edgeMaterials.solid.needsUpdate = true
  }

  private jumpToGoal() {
    if (!this.goal) return
    this.camera.position.copy(this.goal.position)
    this.controls.target.copy(this.goal.target)
  }

  private toWorld(point: Vector3) {
    return this.step.isFlipped
      ? vector(point.x, 2 * this.flipAxisHeight - point.y, -point.z)
      : point
  }

  private flipDirection(direction: Vector3) {
    return this.step.isFlipped
      ? vector(direction.x, -direction.y, -direction.z)
      : direction
  }

  private viewDirection() {
    return vector(...this.step.viewDirection).normalize()
  }

  private isMoving(part: Part) {
    if (this.phase === undefined) return false
    const { page } = this.timeline
    if (this.phase !== Phase.Dock) return part.page === page && part.phase === this.phase
    const wasLoadedInPlace = part.page === page && part.phase === Phase.SlotNuts
    return part.subassembly?.dockPage === page && !wasLoadedInPlace
  }

  private paint() {
    const { page } = this.timeline
    const { materials, edgeMaterials, highlightedPartNumber, step } = this
    for (const { part, mesh, edges } of this.rendered) {
      const isCurrent =
        part.page === page || (part.subassembly?.dockPage === page && part.page < page)
      const isFaded = !isCurrent && step.isFocused
      const isHighlighted = highlightedPartNumber
        ? part.partNumber === highlightedPartNumber && part.page === page
        : this.isMoving(part)
      mesh.visible = part.page <= page
      mesh.material = isHighlighted
        ? materials.highlight
        : isCurrent
          ? materials.current
          : isFaded
            ? materials.faded
            : materials.placed
      edges.material = isFaded ? edgeMaterials.faded : edgeMaterials.solid
    }
    this.needsRender = true
  }

  private stepOutline() {
    const { page } = this.timeline
    const framed = this.parts.filter((part) =>
      this.step.isFocused ? part.page === page : part.page <= page,
    )
    return framed.flatMap((part) =>
      [0, 1].flatMap((progress) => {
        placePart(this.probe, part, this.timeline, progress)
        this.probe.updateMatrix()
        const { min, max } = part.geometry.boundingBox!
        return [min.x, max.x].flatMap((x) =>
          [min.y, max.y].flatMap((y) =>
            [min.z, max.z].map((z) =>
              this.toWorld(vector(x, y, z).applyMatrix4(this.probe.matrix)),
            ),
          ),
        )
      }),
    )
  }

  private frameStep() {
    const { closeUpCorner, ...goal } = frameOutline({
      camera: this.camera,
      outline: this.stepOutline(),
      direction: this.viewDirection(),
      stage: this.stage,
      hasCloseUp: !this.step.isFinished,
    })
    this.goal = goal
    this.closeUpCorner = closeUpCorner
    this.needsRender = true
  }

  private goalCamera() {
    const camera = this.camera.clone()
    if (this.goal) {
      camera.position.copy(this.goal.position)
      camera.lookAt(this.goal.target)
    }
    camera.updateMatrixWorld()
    return camera
  }

  private closeUpBox() {
    const size = closeUpSize(this.stage)
    const left =
      this.closeUpCorner === 'right'
        ? this.stage.width - size - CLOSE_UP_MARGIN
        : CLOSE_UP_MARGIN
    return { left, top: CLOSE_UP_MARGIN, size }
  }

  private preferFacingViewer(parts: Part[]) {
    const direction = this.flipDirection(this.viewDirection())
    const facing = parts.filter((part) => (facingOf(part)?.dot(direction) ?? 0) > 0.15)
    return facing.length ? facing : parts
  }

  private updateCallouts(camera: PerspectiveCamera) {
    const { stage, step, timeline } = this
    if (step.isFinished) {
      this.callouts = []
      return
    }

    const { left, top, size } = this.closeUpBox()
    const obstacles: Obstacle[] = [
      { x: left + size / 2, y: top + size / 2, width: size, height: size },
    ]
    if (step.dimension) {
      const { x, y } = toPixels(this.toWorld(dimensionMidpoint(step.dimension)), camera, stage)
      obstacles.push({ x, y, width: 120, height: 28 })
    }

    const startOf = (part: Part) => {
      placePart(this.probe, part, timeline, 0)
      return this.toWorld(centerOf(part.geometry, this.probe))
    }
    const partNumbers = new Set(step.items.map((item) => item.partNumber))
    const anchors = [...partNumbers].flatMap((partNumber) => {
      const visible = this.parts.filter((part) => {
        if (part.partNumber !== partNumber || part.page !== step.page) return false
        const { x, y } = toPixels(startOf(part), camera, stage)
        return x > 8 && x < stage.width - 8 && y > 8 && y < stage.height - 4
      })
      if (!visible.length) return []
      const part = minBy(this.preferFacingViewer(visible), (candidate) =>
        startOf(candidate).distanceTo(camera.position),
      )
      const { x, y } = toPixels(startOf(part), camera, stage)
      return [{ part, x, y }]
    })
    this.callouts = layoutCallouts(anchors, obstacles, stage)
  }

  private aimCloseUp() {
    this.closeUp = undefined
    const { phase, step, timeline } = this
    if (phase === undefined || !PHASE_DETAILS[phase].hasCloseUp) return

    const viewpoint = this.goal?.position ?? this.camera.position
    const candidates = this.preferFacingViewer(this.parts.filter((part) => this.isMoving(part)))
    const part = minBy(candidates, (candidate) =>
      this.toWorld(candidate.position).distanceTo(viewpoint),
    )
    const facing = facingOf(part)
    if (!facing) return

    const isBelowDeck =
      step.hasCloseUpFromBelow || phase === Phase.InsideWashers || phase === Phase.LockNuts
    const lean = isBelowDeck
      ? vector(-0.35, -0.8, 0)
      : this.flipDirection(this.viewDirection()).multiplyScalar(0.75)
    const direction = this.flipDirection(lean.addScaledVector(facing, 0.75)).normalize()
    placePart(this.probe, part, timeline, 1)
    const target = this.toWorld(move(this.probe.position, facing, part.slotEntry ? 12 : 45))
    this.closeUp = { target, position: move(target, direction, part.slotEntry ? 180 : 380) }
  }

  private updateDimensionLine() {
    const { dimension } = this.step
    this.dimensionLine.visible = !!dimension
    if (!dimension) return
    const from = vector(...dimension.from)
    const to = vector(...dimension.to)
    const tick = Math.abs(to.x - from.x) > 1 ? Z : X
    this.dimensionLine.geometry.dispose()
    this.dimensionLine.geometry = new BufferGeometry().setFromPoints([
      from,
      to,
      move(from, tick, -DIMENSION_TICK),
      move(from, tick, DIMENSION_TICK),
      move(to, tick, -DIMENSION_TICK),
      move(to, tick, DIMENSION_TICK),
    ])
  }

  private readonly tick = (now: number) => {
    const elapsed = now - this.lastFrameAt
    this.lastFrameAt = now
    const isPlaying = this.playAt !== undefined
    this.advanceProgress(now, Math.min(elapsed, 100))

    const phase = phaseAt(this.timeline, this.progress)
    if (phase !== this.phase) {
      this.phase = phase
      this.paint()
      this.aimCloseUp()
    }

    const ease = prefersReducedMotion ? 1 : 1 - Math.exp(-Math.min(elapsed, 250) / CAMERA_EASE)
    const isTurning = this.easeFlip(ease)
    const isTravelling = this.easeCamera(ease)
    const hasOrbited = this.controls.update()
    if (!(this.needsRender || isPlaying || isTurning || isTravelling || hasOrbited)) return

    this.needsRender = false
    this.render()
    this.onUpdate(this.currentState())
  }

  private advanceProgress(now: number, elapsed: number) {
    if (this.playAt === undefined || now <= this.playAt) return
    this.progress = Math.min(1, this.progress + elapsed / (this.timeline.seconds * 1000))
    if (this.progress === 1) this.playAt = undefined
  }

  private easeFlip(ease: number) {
    const goal = this.step.isFlipped ? Math.PI : 0
    const { rotation } = this.flipPivot
    if (rotation.x === goal) return false
    rotation.x = MathUtils.lerp(rotation.x, goal, ease)
    if (Math.abs(goal - rotation.x) < 0.0005) rotation.x = goal
    return true
  }

  private easeCamera(ease: number) {
    if (!this.goal) return false
    this.camera.position.lerp(this.goal.position, ease)
    this.controls.target.lerp(this.goal.target, ease)
    if (this.camera.position.distanceTo(this.goal.position) < 1) this.goal = undefined
    return true
  }

  private render() {
    for (const { part, mesh } of this.rendered) {
      if (mesh.visible) placePart(mesh, part, this.timeline, this.progress)
    }
    this.renderer.render(this.scene, this.camera)
    if (this.closeUp) this.renderCloseUp(this.closeUp)
  }

  private renderCloseUp({ position, target }: View) {
    const { renderer, stage, phase = 0 } = this
    const { left, top, size } = this.closeUpBox()
    const bottom = stage.height - top - size
    const hidden: Object3D[] = this.rendered
      .filter(({ part }) => part.page === this.timeline.page && (part.phase ?? 0) > phase)
      .map(({ mesh }) => mesh)
    if (this.dimensionLine.visible) hidden.push(this.dimensionLine)

    this.closeUpCamera.position.copy(position)
    this.closeUpCamera.lookAt(target)
    hidden.forEach((object) => (object.visible = false))
    renderer.setScissorTest(true)
    renderer.setScissor(left, bottom, size, size)
    renderer.setViewport(left, bottom, size, size)
    renderer.render(this.scene, this.closeUpCamera)
    renderer.setScissorTest(false)
    renderer.setViewport(0, 0, stage.width, stage.height)
    hidden.forEach((object) => (object.visible = true))
  }

  private currentState(): SceneState {
    const { stage, step, phase } = this
    const project = (point: Vector3) =>
      toPixels(this.model.localToWorld(point), this.camera, stage)
    const showsEveryCallout = !isCompact(stage)

    const callouts = this.rendered.flatMap(({ part, mesh }) => {
      const callout = this.callouts.find((candidate) => candidate.part === part)
      if (!callout) return []
      const isShown =
        showsEveryCallout || part.phase === undefined || part.phase === phase
      if (!isShown) return []
      const { x: anchorX, y: anchorY } = project(centerOf(part.geometry, mesh))
      const { labelX, labelY } = callout
      return [{ partNumber: part.partNumber, labelX, labelY, anchorX, anchorY }]
    })

    return {
      progress: this.progress,
      phase,
      isOrbiting: this.isOrbiting,
      callouts,
      dimension: step.dimension && project(dimensionMidpoint(step.dimension)),
      closeUp: this.closeUp && this.closeUpBox(),
    }
  }
}
