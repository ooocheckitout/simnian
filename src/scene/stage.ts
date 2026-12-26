import type { Camera, Vector3 } from 'three'

export interface Stage {
  width: number
  height: number
}

export const CLOSE_UP_MARGIN = 12

export const isCompact = ({ width, height }: Stage) => width < 600 || height < 400

export const closeUpSize = ({ width, height }: Stage) =>
  Math.round(Math.min(230, Math.max(96, Math.min(width * 0.3, height * 0.38))))

export function toPixels(position: Vector3, camera: Camera, { width, height }: Stage) {
  const pixels = position.clone().project(camera)
  pixels.x = ((pixels.x + 1) / 2) * width
  pixels.y = ((1 - pixels.y) / 2) * height
  return pixels
}
