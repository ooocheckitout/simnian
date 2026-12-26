import type { Mesh, Scene, WebGLRenderer } from 'three'
import { type Phase } from '../assemblies/phases'
import type { AssemblyModel } from './AssemblyModel'
import { CloseUpCamera } from './closeUp'
import { OrbitCamera, type Insets } from './OrbitCamera'
import { vector } from './primitives'
import { SHOWCASE_VIEW, prefersReducedMotion } from './settings'
import { createRenderer, createStudio } from './studio'
import { phaseAt } from './timeline'

export interface BuildState {
  progress: number
  dimension?: { x: number; y: number }
  hasCloseUp: boolean
}

interface BuildSceneOptions {
  canvas: HTMLCanvasElement
  closeUpCanvas: HTMLCanvasElement
  model: AssemblyModel
  stepNumber: number
  insets: (width: number, height: number) => Insets
  onUpdate: (state: BuildState) => void
}

const START_DELAY = 700
const TURNTABLE_SPEED = 0.0003
// Stops just before the next Phase, so a replayed Phase stays the current one.
const PHASE_END = 1e-4

export function stepAim(model: AssemblyModel, stepNumber: number, progresses = [0, 1]) {
  const direction = vector(...model.step(stepNumber).viewDirection).normalize()
  return {
    box: model.boxOfStep(stepNumber, progresses),
    azimuth: Math.atan2(direction.x, direction.z),
    elevation: Math.asin(direction.y),
  }
}

/** Plays the Steps of one Assembly. */
export class BuildScene {
  private readonly canvas: HTMLCanvasElement
  private readonly closeUpCanvas: HTMLCanvasElement
  private readonly model: AssemblyModel
  private readonly insets: (width: number, height: number) => Insets
  private readonly onUpdate: (state: BuildState) => void
  private readonly renderer: WebGLRenderer
  private readonly scene: Scene
  private readonly floor: Mesh
  private readonly orbit: OrbitCamera
  private readonly closeUp: CloseUpCamera
  private readonly resizeObserver = new ResizeObserver(() => this.resize())

  private stepNumber: number
  private progress = 0
  private stopAt = 1
  private wait = START_DELAY
  private isComplete = false
  private markedPartNumber?: string
  private seatGap?: number
  private needsRender = true
  private lastFrameAt = 0
  private readonly floorHeights = new Map<number, number>()

  constructor({ canvas, closeUpCanvas, model, stepNumber, insets, onUpdate }: BuildSceneOptions) {
    this.canvas = canvas
    this.closeUpCanvas = closeUpCanvas
    this.model = model
    this.stepNumber = stepNumber
    this.insets = insets
    this.onUpdate = onUpdate
    this.renderer = createRenderer({ canvas })
    const { scene, floor } = createStudio(this.renderer)
    this.scene = scene
    this.floor = floor
    this.scene.add(model.pivot)
    this.orbit = new OrbitCamera(canvas)
    this.closeUp = new CloseUpCamera(this.renderer, scene)
    this.goToStep(stepNumber)
    model.pivot.rotation.x = this.flipAngle
    this.resizeObserver.observe(canvas)
    this.renderer.setAnimationLoop(this.tick)
  }

  goToStep(stepNumber: number) {
    this.stepNumber = stepNumber
    this.isComplete = false
    this.markedPartNumber = undefined
    this.orbit.aimAt(stepAim(this.model, stepNumber))
    this.replay(START_DELAY)
  }

  /** Shows the finished Assembly on a turntable. */
  complete() {
    this.isComplete = true
    this.orbit.aimAt({ box: this.model.finishedBox, ...SHOWCASE_VIEW })
    this.needsRender = true
  }

  mark(partNumber?: string) {
    this.markedPartNumber = partNumber
    this.needsRender = true
  }

  setSeatGap(seatGap?: number) {
    this.seatGap = seatGap
    this.needsRender = true
  }

  replay(wait = 0) {
    this.progress = prefersReducedMotion || this.model.step(this.stepNumber).isFinished ? 1 : 0
    this.stopAt = 1
    this.wait = wait
    this.needsRender = true
  }

  playPhase(phase: Phase) {
    const segment = this.timeline.segments.find((candidate) => candidate.phase === phase)
    if (!segment) return
    this.stopAt = segment.to - PHASE_END
    this.progress = prefersReducedMotion ? this.stopAt : segment.from
    this.wait = 0
    this.needsRender = true
  }

  zoom(factor: number) {
    this.orbit.zoom(factor)
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.resizeObserver.disconnect()
    this.orbit.dispose()
    this.model.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  private get timeline() {
    return this.model.timeline(this.stepNumber)
  }

  private get flipAngle() {
    return !this.isComplete && this.model.step(this.stepNumber).isFlipped ? Math.PI : 0
  }

  private resize() {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth || !clientHeight) return
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.orbit.resize(clientWidth, clientHeight, this.insets(clientWidth, clientHeight))
    // Resizing clears the canvas, so draw now instead of on the next frame.
    this.render()
  }

  private readonly tick = (now: number) => {
    const elapsed = Math.min(100, now - this.lastFrameAt)
    this.lastFrameAt = now
    if (!this.canvas.clientWidth) return

    if (this.progress < this.stopAt) {
      if (this.wait > 0) this.wait -= elapsed
      else {
        this.progress = Math.min(
          this.stopAt,
          this.progress + elapsed / 1000 / this.timeline.seconds,
        )
        this.needsRender = true
      }
    }
    if (this.isComplete && !prefersReducedMotion && !this.orbit.isDragging) {
      this.orbit.rotate(elapsed * TURNTABLE_SPEED)
    }
    if (this.orbit.update(elapsed, prefersReducedMotion)) this.needsRender = true
    this.easeFlip(elapsed)
    if (this.needsRender) this.render()
  }

  private easeFlip(elapsed: number) {
    const { rotation } = this.model.pivot
    const remaining = this.flipAngle - rotation.x
    if (!remaining) return
    const ease = prefersReducedMotion || Math.abs(remaining) < 0.001 ? 1 : 1 - Math.exp(-elapsed / 320)
    rotation.x += remaining * ease
    this.needsRender = true
  }

  private render() {
    this.needsRender = false
    const { model, stepNumber, seatGap, isComplete } = this
    const hasCloseUp = this.renderCloseUp()

    if (isComplete) {
      model.poseBuild(1)
      this.floor.position.y = model.finishedBox.min.y - 1
    } else {
      model.poseStep(stepNumber, this.progress, {
        isFocused: true,
        markedPartNumber: this.markedPartNumber,
        seatGap: model.step(stepNumber).isFinished ? seatGap : undefined,
      })
      this.floor.position.y = this.floorHeight
    }
    const hasDimension = !isComplete && model.showDimension(stepNumber, seatGap)
    const { clientWidth, clientHeight } = this.canvas
    this.renderer.setViewport(0, 0, clientWidth, clientHeight)
    this.renderer.render(this.scene, this.orbit.camera)

    this.onUpdate({
      progress: this.progress,
      hasCloseUp,
      dimension: hasDimension ? this.dimensionPosition() : undefined,
    })
  }

  private get floorHeight() {
    let height = this.floorHeights.get(this.stepNumber)
    if (height === undefined) {
      height = this.model.boxOfStep(this.stepNumber, [1]).min.y - 1
      this.floorHeights.set(this.stepNumber, height)
    }
    return height
  }

  private dimensionPosition() {
    const { clientWidth, clientHeight } = this.canvas
    const point = this.model
      .localToWorld(this.model.dimensionCenter)
      .project(this.orbit.camera)
    return { x: ((point.x + 1) / 2) * clientWidth, y: ((1 - point.y) / 2) * clientHeight }
  }

  /** Shows the running Phase, or the last one with a close-up when the Step is built. */
  private renderCloseUp() {
    const { model, stepNumber, floor } = this
    if (this.isComplete || model.step(stepNumber).isFinished) return false
    const running = phaseAt(this.timeline, this.progress)
    const phase =
      running ??
      this.timeline.segments.filter((segment) => model.hasCloseUp(segment.phase)).at(-1)?.phase
    if (phase === undefined || !model.hasCloseUp(phase)) return false
    const view = model.closeUpView(stepNumber, phase)
    if (!view) return false

    model.poseStep(stepNumber, this.progress, {
      isFocused: true,
      upTo: running,
      markedPhase: phase,
    })
    model.showDimension(undefined)
    const { rotation } = model.pivot
    const angle = rotation.x
    rotation.x = this.flipAngle
    floor.visible = false
    this.closeUp.render(this.closeUpCanvas, view)
    floor.visible = true
    rotation.x = angle
    return true
  }
}
