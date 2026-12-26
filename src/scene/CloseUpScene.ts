import type { Phase } from '../assemblies/phases'
import type { Assembly } from '../assemblies/types'
import { AssemblyModel } from './AssemblyModel'
import { CloseUpCamera, type View } from './closeUp'
import { prefersReducedMotion } from './settings'
import { createLitScene, createRenderer } from './studio'

export interface Clip {
  assembly: Assembly
  stepNumber: number
  phase: Phase
}

interface LoadedClip extends Clip {
  canvas: HTMLCanvasElement
  model: AssemblyModel
  view: View
}

const LOOP_TIME = 3600
const MOVE_TIME = 2400
const STILL_AT = 0.55

/** Repeats one Phase of a Step on each canvas. */
export class CloseUpScene {
  private readonly renderer = createRenderer()
  private readonly scene = createLitScene(this.renderer)
  private readonly closeUp = new CloseUpCamera(this.renderer, this.scene)
  private readonly clips: LoadedClip[] = []
  private readonly visible = new Set<Element>()
  private readonly visibilityObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) this.visible.add(target)
      else this.visible.delete(target)
    }
  })
  private isDisposed = false
  private startedAt?: number

  constructor(clips: (Clip & { canvas: HTMLCanvasElement })[]) {
    this.renderer.shadowMap.enabled = false
    for (const clip of clips) void this.add(clip)
    this.renderer.setAnimationLoop(this.tick)
  }

  dispose() {
    this.isDisposed = true
    this.renderer.setAnimationLoop(null)
    this.visibilityObserver.disconnect()
    for (const { model } of this.clips) model.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  private async add(clip: Clip & { canvas: HTMLCanvasElement }) {
    const model = await AssemblyModel.load(clip.assembly)
    const view = model.closeUpView(clip.stepNumber, clip.phase)
    if (this.isDisposed || !view) return model.dispose()
    model.pivot.visible = false
    model.pivot.rotation.x = model.step(clip.stepNumber).isFlipped ? Math.PI : 0
    this.scene.add(model.pivot)
    this.clips.push({ ...clip, model, view })
    this.visibilityObserver.observe(clip.canvas)
  }

  private readonly tick = (now: number) => {
    this.startedAt ??= now
    const moved = Math.min(1, ((now - this.startedAt) % LOOP_TIME) / MOVE_TIME)
    for (const clip of this.clips) {
      if (!this.visible.has(clip.canvas)) continue
      this.render(clip, prefersReducedMotion ? STILL_AT : moved)
    }
  }

  private render({ canvas, model, stepNumber, phase, view }: LoadedClip, moved: number) {
    const segment = model.timeline(stepNumber).segments.find((entry) => entry.phase === phase)
    if (!segment) return
    // Just short of the end, so the next Phase does not start.
    const progress = segment.from + (segment.to - segment.from) * moved * 0.9999
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    model.poseStep(stepNumber, progress, { upTo: phase, markedPhase: phase })
    model.pivot.visible = true
    this.closeUp.render(canvas, view)
    model.pivot.visible = false
  }
}
