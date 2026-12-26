import { MathUtils, PerspectiveCamera, type Box3 } from 'three'
import { vector } from './primitives'

export interface Insets {
  left: number
  right: number
  top: number
  bottom: number
}

interface Aim {
  box: Box3
  /** Radians around the vertical axis. */
  azimuth: number
  /** Radians above the horizon. */
  elevation: number
}

const EASE = 320
const SPIN_DECAY = 260

/** Keeps a box in frame, eases to a new aim, and turns with the pointer. */
export class OrbitCamera {
  readonly camera = new PerspectiveCamera(24, 1, 50, 20000)

  private readonly canvas: HTMLCanvasElement
  private aim?: Aim
  private insets: Insets = { left: 0, right: 0, top: 0, bottom: 0 }
  private readonly current = { center: vector(0, 0, 0), distance: 0, azimuth: 0, elevation: 0 }
  private readonly goal = { center: vector(0, 0, 0), distance: 0 }
  private yaw = 0
  private pitch = 0
  private spin = 0
  private zoomFactor = 1
  private drag?: { x: number; y: number; at: number }
  private hasTurned = false
  private readonly listeners = new AbortController()

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const { signal } = this.listeners
    const release = () => (this.drag = undefined)
    canvas.addEventListener('pointerdown', this.press, { signal })
    canvas.addEventListener('pointermove', this.turn, { signal })
    canvas.addEventListener('pointerup', release, { signal })
    canvas.addEventListener('pointercancel', release, { signal })
  }

  get isDragging() {
    return !!this.drag
  }

  resize(width: number, height: number, insets: Insets) {
    this.insets = insets
    this.camera.aspect = width / height
    this.camera.setViewOffset(
      width,
      height,
      (insets.right - insets.left) / 2,
      (insets.bottom - insets.top) / 2,
      width,
      height,
    )
    this.jump()
  }

  aimAt(aim: Aim) {
    this.aim = aim
    this.yaw = this.pitch = this.spin = 0
    this.zoomFactor = 1
  }

  zoom(factor: number) {
    this.zoomFactor = MathUtils.clamp(this.zoomFactor * factor, 0.7, 4)
  }

  rotate(radians: number) {
    this.yaw += radians
    this.hasTurned = true
  }

  /** Skips the easing. */
  jump() {
    if (!this.aim) return
    this.fit()
    const { azimuth, elevation } = this.aim
    this.current.center.copy(this.goal.center)
    Object.assign(this.current, { distance: this.goal.distance, azimuth, elevation })
    this.place()
  }

  /** Returns whether the view changed. */
  update(elapsed: number, isStill: boolean) {
    if (!this.aim) return false
    let hasChanged = this.hasTurned
    this.hasTurned = false
    if (!this.drag && Math.abs(this.spin) > 0.00002) {
      this.yaw += this.spin * elapsed
      this.spin *= Math.exp(-elapsed / SPIN_DECAY)
      hasChanged = true
    }

    this.fit()
    const { current, goal, aim } = this
    const turn = MathUtils.euclideanModulo(aim.azimuth - current.azimuth + Math.PI, 2 * Math.PI) - Math.PI
    const climb = aim.elevation - current.elevation
    const remaining =
      Math.abs(goal.distance - current.distance) +
      current.center.distanceTo(goal.center) +
      (Math.abs(turn) + Math.abs(climb)) * 500
    if (remaining > 0.5) {
      const ease = isStill ? 1 : 1 - Math.exp(-elapsed / EASE)
      current.distance += (goal.distance - current.distance) * ease
      current.center.lerp(goal.center, ease)
      current.azimuth += turn * ease
      current.elevation += climb * ease
      hasChanged = true
    }
    if (hasChanged) this.place()
    return hasChanged
  }

  dispose() {
    this.listeners.abort()
  }

  private axes(azimuth: number, elevation: number) {
    const direction = vector(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    )
    const right = vector(Math.cos(azimuth), 0, -Math.sin(azimuth))
    return { direction, right, up: direction.clone().cross(right) }
  }

  private fit() {
    const { aim, camera, canvas, goal, insets } = this
    if (!aim) return
    const { direction, right, up } = this.axes(aim.azimuth + this.yaw, aim.elevation + this.pitch)
    const { min, max } = aim.box
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    const halfFov = Math.tan(MathUtils.degToRad(camera.fov / 2))
    const halfWidth =
      halfFov * camera.aspect * Math.max(0.3, 1 - (insets.left + insets.right) / width) * 0.94
    const halfHeight = halfFov * Math.max(0.3, 1 - (insets.top + insets.bottom) / height)
    aim.box.getCenter(goal.center)
    goal.distance = 0
    for (const x of [min.x, max.x]) {
      for (const y of [min.y, max.y]) {
        for (const z of [min.z, max.z]) {
          const corner = vector(x, y, z).sub(goal.center)
          const depth = corner.dot(direction)
          goal.distance = Math.max(
            goal.distance,
            Math.abs(corner.dot(right)) / halfWidth + depth,
            Math.abs(corner.dot(up)) / halfHeight + depth,
          )
        }
      }
    }
    goal.distance /= this.zoomFactor
  }

  private place() {
    const { camera, current } = this
    const { direction } = this.axes(current.azimuth + this.yaw, current.elevation + this.pitch)
    camera.position.copy(current.center).addScaledVector(direction, current.distance)
    camera.lookAt(current.center)
    camera.updateMatrixWorld()
  }

  private readonly press = (event: PointerEvent) => {
    this.drag = { x: event.clientX, y: event.clientY, at: event.timeStamp }
    this.spin = 0
    this.canvas.setPointerCapture(event.pointerId)
  }

  private readonly turn = (event: PointerEvent) => {
    if (!this.drag) return
    const width = this.canvas.clientWidth
    const yaw = (-4 * (event.clientX - this.drag.x)) / width
    this.yaw += yaw
    this.spin = yaw / Math.max(1, event.timeStamp - this.drag.at)
    this.pitch = MathUtils.clamp(
      this.pitch + (2 * (event.clientY - this.drag.y)) / width,
      -0.9,
      0.75,
    )
    this.drag = { x: event.clientX, y: event.clientY, at: event.timeStamp }
    this.hasTurned = true
  }
}
