import { MathUtils } from 'three'
import type { Part } from '../assemblies/types'
import type { Stage } from './stage'

export interface CalloutAnchor {
  part: Part
  x: number
  y: number
}

export interface CalloutLayout {
  part: Part
  labelX: number
  labelY: number
}

export interface Obstacle {
  x: number
  y: number
  width: number
  height: number
}

const LABEL_HEIGHT = 24
const labelWidth = ({ partNumber }: Part) => 16 + 8 * partNumber.length

const LABEL_OFFSETS = [42, 62, 86, 112].flatMap((radius) =>
  [-50, -130, -20, -160, 20, 160, 50, 130, -90, 90].map((degrees) => {
    const angle = MathUtils.degToRad(degrees)
    return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
  }),
)
const FALLBACK_OFFSET = { x: 0, y: -40 }

export function layoutCallouts(
  anchors: CalloutAnchor[],
  obstacles: Obstacle[],
  stage: Stage,
): CalloutLayout[] {
  const occupied = [...obstacles]

  const isFree = (x: number, y: number, width: number) =>
    x > width / 2 + 2 &&
    x < stage.width - width / 2 - 2 &&
    y > 14 &&
    y < stage.height - 16 &&
    !occupied.some(
      (box) =>
        Math.abs(box.x - x) < (box.width + width + 6) / 2 &&
        Math.abs(box.y - y) < (box.height + 26) / 2,
    ) &&
    !anchors.some((anchor) => Math.abs(anchor.x - x) < width / 2 + 6 && Math.abs(anchor.y - y) < 18)

  return [...anchors]
    .sort((a, b) => a.y - b.y)
    .map(({ part, x, y }) => {
      const width = labelWidth(part)
      const offset =
        LABEL_OFFSETS.find((candidate) => isFree(x + candidate.x, y + candidate.y, width)) ??
        FALLBACK_OFFSET
      const labelX = x + offset.x
      const labelY = y + offset.y
      occupied.push({ x: labelX, y: labelY, width, height: LABEL_HEIGHT })
      return { part, labelX, labelY }
    })
}
