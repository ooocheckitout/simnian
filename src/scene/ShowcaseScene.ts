import type { Mesh, Scene, WebGLRenderer } from 'three'
import type { Assembly } from '../assemblies/types'
import { AssemblyModel } from './AssemblyModel'
import { OrbitCamera, type Insets } from './OrbitCamera'
import { SHOWCASE_VIEW, prefersReducedMotion } from './settings'
import { createRenderer, createStudio } from './studio'

interface ShowcaseSceneOptions {
  canvas: HTMLCanvasElement
  assemblies: Assembly[]
  start: Assembly
  /** Holds the start Assembly at this Step instead of playing. */
  heldStep?: number
  insets: (width: number, height: number) => Insets
  onShow: (assembly: Assembly) => void
  onProgress: (progress: number) => void
}

const BUILD_TIME = 9000
const REST_TIME = 2600

/** Builds one Assembly after another. */
export class ShowcaseScene {
  private readonly options: ShowcaseSceneOptions
  private readonly renderer: WebGLRenderer
  private readonly scene: Scene
  private readonly floor: Mesh
  private readonly orbit: OrbitCamera
  private readonly models = new Map<Assembly, Promise<AssemblyModel>>()
  private readonly resizeObserver = new ResizeObserver(() => this.resize())
  private readonly visibilityObserver = new IntersectionObserver((entries) => {
    this.isVisible = entries.at(-1)!.isIntersecting
  })

  private model?: AssemblyModel
  private wanted: Assembly
  private progress = 0
  private rest = 0
  private isPlaying: boolean
  private isVisible = true
  private isDisposed = false
  private needsRender = true
  private lastFrameAt = 0

  constructor(options: ShowcaseSceneOptions) {
    this.options = options
    this.wanted = options.start
    this.isPlaying = !options.heldStep && !prefersReducedMotion
    this.renderer = createRenderer({ canvas: options.canvas })
    const { scene, floor } = createStudio(this.renderer)
    this.scene = scene
    this.floor = floor
    this.orbit = new OrbitCamera(options.canvas)
    this.resizeObserver.observe(options.canvas)
    this.visibilityObserver.observe(options.canvas)
    void this.show(options.start)
    this.renderer.setAnimationLoop(this.tick)
  }

  /** Puts an Assembly on the stage and builds it from its first Part. */
  async show(assembly: Assembly) {
    this.wanted = assembly
    const model = await this.load(assembly)
    if (this.isDisposed || this.wanted !== assembly) return
    this.model?.pivot.removeFromParent()
    this.model = model
    this.scene.add(model.pivot)
    this.floor.position.y = model.finishedBox.min.y - 1
    this.progress = this.startProgress(model)
    this.rest = REST_TIME
    this.orbit.aimAt({ box: model.finishedBox, ...SHOWCASE_VIEW })
    this.orbit.jump()
    this.needsRender = true
    this.options.onShow(assembly)
    if (!this.options.heldStep) void this.load(this.next)
  }

  play() {
    if (this.progress >= 1) this.progress = 0
    this.isPlaying = true
  }

  pause() {
    this.isPlaying = false
  }

  dispose() {
    this.isDisposed = true
    this.renderer.setAnimationLoop(null)
    this.resizeObserver.disconnect()
    this.visibilityObserver.disconnect()
    this.orbit.dispose()
    for (const model of this.models.values()) void model.then((loaded) => loaded.dispose())
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  private get next() {
    const { assemblies } = this.options
    return assemblies[(assemblies.indexOf(this.wanted) + 1) % assemblies.length]!
  }

  private load(assembly: Assembly) {
    let model = this.models.get(assembly)
    if (!model) {
      model = AssemblyModel.load(assembly)
      this.models.set(assembly, model)
    }
    return model
  }

  private startProgress(model: AssemblyModel) {
    const { heldStep } = this.options
    if (heldStep) return Math.min(0.99, (heldStep - 2 + 0.45) / (model.lastBuildStep - 1))
    return prefersReducedMotion ? 1 : 0
  }

  private resize() {
    const { canvas, insets } = this.options
    if (!canvas.clientWidth) return
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    this.orbit.resize(canvas.clientWidth, canvas.clientHeight, insets(canvas.clientWidth, canvas.clientHeight))
    this.render()
  }

  private readonly tick = (now: number) => {
    const elapsed = Math.min(100, now - this.lastFrameAt)
    this.lastFrameAt = now
    if (!this.isVisible || !this.model) return
    if (this.isPlaying) this.advance(elapsed)
    if (this.orbit.update(elapsed, prefersReducedMotion)) this.needsRender = true
    if (this.needsRender) this.render()
  }

  private advance(elapsed: number) {
    if (this.progress < 1) {
      this.progress = Math.min(1, this.progress + elapsed / BUILD_TIME)
      this.needsRender = true
      return
    }
    if (this.wanted !== this.model?.assembly) return
    this.rest -= elapsed
    if (this.rest <= 0) void this.show(this.next)
  }

  private render() {
    if (!this.model) return
    this.needsRender = false
    this.model.poseBuild(this.progress)
    this.renderer.render(this.scene, this.orbit.camera)
    this.options.onProgress(this.progress)
  }
}
