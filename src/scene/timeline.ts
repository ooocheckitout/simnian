import { MathUtils } from 'three'
import { PHASE_DETAILS, Phase } from '../assemblies/phases'
import type { Part, Step } from '../assemblies/types'

interface TimelineSegment {
  phase: Phase
  from: number
  to: number
}

export interface Timeline {
  page: number
  seconds: number
  segments: TimelineSegment[]
}

/** Whether the Part moves into the frame, or into a larger Subassembly, on this Page. */
export function docksOn(part: Part, page: number) {
  for (let dock = part.subassembly; dock; dock = dock.parent) {
    if (dock.dockPage === page) return true
  }
  return false
}

/** Whether the Part is in a Subassembly that joins the frame on a later Page. */
function isParked(part: Part, page: number) {
  for (let dock = part.subassembly; dock; dock = dock.parent) {
    if (dock.dockPage > page) return true
  }
  return false
}

/**
 * The Parts to show in a Step. Work on a parked Subassembly happens on the bench, so it shows only that
 * Subassembly. Every other Step hides the parked ones, because they would hang in the air.
 */
export function partsInStep(parts: Part[], step: Step): Part[] {
  const { page, isFinished, isFocused } = step
  if (isFinished) return parts
  if (isFocused) return parts.filter((part) => part.page === page)
  const outermost = ({ subassembly }: Part) => subassembly?.parent ?? subassembly
  const moving = parts.filter((part) => part.page === page || docksOn(part, page))
  const onBench = moving.filter((part) => isParked(part, page))
  const benches = new Set(onBench.map(outermost))
  const hidesFrame = onBench.length > 0 && onBench.length === moving.length
  return parts.filter(
    (part) =>
      part.page <= page && (isParked(part, page) ? benches.has(outermost(part)) : !hidesFrame),
  )
}

/** The Parts that are on the frame, or join it, on this Page. */
export const partsOnFrame = (parts: Part[], page: number) =>
  parts.filter((part) => part.page <= page && !isParked(part, page))

export function createTimeline(parts: Part[], page: number): Timeline {
  const phases = new Set<Phase>()
  for (const part of parts) {
    if (part.page === page && part.phase !== undefined) phases.add(part.phase)
    if (docksOn(part, page)) phases.add(Phase.Dock)
  }
  const ordered = [...phases].sort((a, b) => a - b)
  const seconds = ordered.reduce<number>((total, phase) => total + PHASE_DETAILS[phase].seconds, 0)
  let elapsed = 0
  const segments = ordered.map((phase) => {
    const from = elapsed / seconds
    elapsed += PHASE_DETAILS[phase].seconds
    return { phase, from, to: elapsed / seconds }
  })
  return { page, seconds, segments }
}

export const phaseAt = (timeline: Timeline, progress: number) =>
  timeline.segments.find((segment) => progress < segment.to)?.phase

export function phaseProgress(timeline: Timeline, phase: Phase, progress: number) {
  const segment = timeline.segments.find((candidate) => candidate.phase === phase)
  if (!segment) return 1
  return MathUtils.clamp((progress - segment.from) / (segment.to - segment.from), 0, 1)
}
