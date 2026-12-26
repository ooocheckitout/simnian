import { MathUtils } from 'three'
import { PHASE_DETAILS, Phase } from '../assemblies/phases'
import type { Part } from '../assemblies/types'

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

export function createTimeline(parts: Part[], page: number): Timeline {
  const phases = new Set<Phase>()
  for (const part of parts) {
    if (part.page === page && part.phase !== undefined) phases.add(part.phase)
    if (part.subassembly?.dockPage === page) phases.add(Phase.Dock)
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
