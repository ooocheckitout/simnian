import { DirectionalLight, PerspectiveCamera, type Scene, type Vector3, type WebGLRenderer } from 'three'

export interface View {
  target: Vector3
  position: Vector3
}

/** Renders a small view with the shared renderer and copies it to its own canvas. */
export class CloseUpCamera {
  private readonly camera = new PerspectiveCamera(28, 1, 10, 20000)
  private readonly lamp = new DirectionalLight('#ffffff', 0)

  private readonly renderer: WebGLRenderer
  private readonly scene: Scene

  constructor(renderer: WebGLRenderer, scene: Scene) {
    this.renderer = renderer
    this.scene = scene
    scene.add(this.lamp, this.lamp.target)
  }

  render(canvas: HTMLCanvasElement, { position, target }: View) {
    const { renderer, camera, lamp } = this
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return

    camera.aspect = width / height
    camera.updateProjectionMatrix()
    camera.position.copy(position)
    camera.lookAt(target)
    lamp.position.copy(position)
    lamp.target.position.copy(target)
    lamp.intensity = 2

    const updatesShadows = renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate = false
    renderer.setViewport(0, 0, width, height)
    renderer.setScissor(0, 0, width, height)
    renderer.setScissorTest(true)
    renderer.render(this.scene, camera)
    renderer.setScissorTest(false)
    renderer.shadowMap.autoUpdate = updatesShadows
    lamp.intensity = 0

    const source = renderer.domElement
    const pixelWidth = Math.round(width * renderer.getPixelRatio())
    const pixelHeight = Math.round(height * renderer.getPixelRatio())
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight
    const context = canvas.getContext('2d')!
    context.clearRect(0, 0, pixelWidth, pixelHeight)
    context.drawImage(
      source,
      0,
      source.height - pixelHeight,
      pixelWidth,
      pixelHeight,
      0,
      0,
      pixelWidth,
      pixelHeight,
    )
  }
}
