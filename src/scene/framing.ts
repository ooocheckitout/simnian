import { Box3, MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { Y, move } from './primitives'
import { CLOSE_UP_MARGIN, closeUpSize, isCompact, toPixels, type Stage } from './stage'

export type Corner = 'left' | 'right'

export interface View {
  target: Vector3
  position: Vector3
}

interface Framing extends View {
  closeUpCorner: Corner
}

interface FramingOptions {
  camera: PerspectiveCamera
  outline: Vector3[]
  direction: Vector3
  stage: Stage
  hasCloseUp: boolean
}

const FIT_ITERATIONS = 6
const CLEARANCE_ITERATIONS = 14
const CLEARANCE_ZOOM_OUT = 1.06
const EDGE_GAP = 5
const CLOSE_UP_GAP = 8

export function frameOutline({
  camera,
  outline,
  direction,
  stage,
  hasCloseUp,
}: FramingOptions): Framing {
  const { width, height } = stage
  const right = Y.clone().cross(direction).normalize()
  const up = direction.clone().cross(right)
  const halfFovTangent = Math.tan(MathUtils.degToRad(camera.fov / 2))
  const padding = isCompact(stage) ? 20 : Math.min(56, width * 0.08)
  const box = new Box3().setFromPoints(outline)
  const target = box.getCenter(new Vector3())
  const eye = camera.clone()
  let distance = box.getSize(new Vector3()).length() / halfFovTangent
  let closeUpCorner: Corner = 'right'

  const slide = (x: number, y: number) => {
    const unitsPerPixel = (2 * distance * halfFovTangent) / height
    target.addScaledVector(right, -x * unitsPerPixel).addScaledVector(up, y * unitsPerPixel)
  }

  const project = () => {
    eye.position.copy(move(target, direction, distance))
    eye.lookAt(target)
    eye.updateMatrixWorld()
    const points = outline.map((point) => toPixels(point, eye, stage))
    const { min, max } = new Box3().setFromPoints(points)
    return { points, left: min.x, right: max.x, top: min.y, bottom: max.y }
  }

  for (let i = 0; i < FIT_ITERATIONS; i++) {
    const projected = project()
    slide(
      width / 2 - (projected.left + projected.right) / 2,
      height / 2 - (projected.top + projected.bottom) / 2,
    )
    distance *= Math.max(
      (projected.right - projected.left) / (width - 2 * padding),
      (projected.bottom - projected.top) / (height - 2 * padding),
    )
  }

  if (hasCloseUp) {
    const reserved = closeUpSize(stage) + CLOSE_UP_MARGIN + 4
    const margin = padding * 0.6
    let projected = project()

    const overlaps = (corner: Corner, x: number, y: number) =>
      projected.points.some(
        (point) =>
          point.y + y < CLOSE_UP_MARGIN + reserved &&
          (corner === 'right'
            ? point.x + x > width - reserved - CLOSE_UP_GAP
            : point.x + x < reserved + CLOSE_UP_GAP),
      )

    for (let i = 0; i < CLEARANCE_ITERATIONS; i++) {
      const down = Math.max(0, height - margin - projected.bottom)
      const slides: { corner: Corner; x: number; y: number }[] = [
        { corner: 'right', x: 0, y: 0 },
        { corner: 'left', x: 0, y: 0 },
        { corner: 'right', x: 0, y: down },
        { corner: 'left', x: 0, y: down },
        { corner: 'right', x: -Math.max(0, projected.left - margin), y: down },
        { corner: 'left', x: Math.max(0, width - margin - projected.right), y: down },
      ]
      const clear = slides.find(({ corner, x, y }) => !overlaps(corner, x, y))
      if (clear) {
        const centered = target.clone()
        closeUpCorner = clear.corner
        slide(clear.x, clear.y)
        projected = project()
        const isInside =
          projected.left > EDGE_GAP &&
          projected.right < width - EDGE_GAP &&
          projected.top > EDGE_GAP &&
          projected.bottom < height - EDGE_GAP
        if (isInside && !overlaps(closeUpCorner, 0, 0)) break
        target.copy(centered)
      }
      distance *= CLEARANCE_ZOOM_OUT
      projected = project()
    }
  }

  return { target, position: move(target, direction, distance), closeUpCorner }
}
