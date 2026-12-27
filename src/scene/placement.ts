import { MathUtils, Quaternion, type Object3D } from 'three'
import { Phase } from '../assemblies/phases'
import type { Part, SlotEntry } from '../assemblies/types'
import { Z } from './primitives'
import { phaseProgress, type Timeline } from './timeline'

const SLOT_ENTRY_PATH = [
  { at: 0, across: 0, height: 38, tilt: 0 },
  { at: 0.22, across: 0.75, height: 16, tilt: -90 },
  { at: 0.48, across: 0.75, height: -1, tilt: -90 },
  { at: 0.56, across: 1.5, height: -1.75, tilt: -85 },
  { at: 0.62, across: 2, height: -2.25, tilt: -75 },
  { at: 0.68, across: 2.75, height: -3, tilt: -60 },
  { at: 0.74, across: 3, height: -3.75, tilt: -45 },
  { at: 0.79, across: 2.5, height: -4.5, tilt: -30 },
  { at: 0.83, across: 2, height: -5, tilt: -20 },
  { at: 0.87, across: 2, height: -5.25, tilt: -15 },
  { at: 0.9, across: 2.25, height: -5, tilt: -10 },
  { at: 0.93, across: 1.5, height: -5.6, tilt: -7 },
  { at: 0.95, across: 0.75, height: -5.4, tilt: -5 },
  { at: 0.98, across: 0.25, height: -5, tilt: 0 },
  { at: 1, across: 0, height: -4.6, tilt: 0 },
]
const SEATED_HEIGHT = -4.6

const tiltRotation = new Quaternion()
const hingeRotation = new Quaternion()

function applySlotEntry(target: Object3D, { normal, across }: SlotEntry, progress: number) {
  const next = Math.max(
    1,
    SLOT_ENTRY_PATH.findIndex((point) => progress <= point.at),
  )
  const start = SLOT_ENTRY_PATH[next - 1]!
  const end = SLOT_ENTRY_PATH[next]!
  const between = (key: 'across' | 'height' | 'tilt') =>
    MathUtils.mapLinear(progress, start.at, end.at, start[key], end[key])
  target.position
    .addScaledVector(across, between('across'))
    .addScaledVector(normal, between('height') - SEATED_HEIGHT)
  target.quaternion.multiply(
    tiltRotation.setFromAxisAngle(Z, MathUtils.degToRad(between('tilt'))),
  )
}

const remaining = (progress: number) => 1 - MathUtils.smoothstep(progress, 0, 1)

/** Progress within the first or the second half. */
const inHalf = (progress: number, half: 1 | 2) =>
  MathUtils.clamp(progress * 2 - (half - 1), 0, 1)

function applyApproach(target: Object3D, { approach, approachTurn }: Part, progress: number) {
  if (!approach) return
  if (!approachTurn) {
    target.position.addScaledVector(approach, remaining(progress))
    return
  }
  const toTurn = remaining(inHalf(progress, 1))
  target.position
    .addScaledVector(approach, toTurn)
    .addScaledVector(approachTurn, remaining(inHalf(progress, 2)) - toTurn)
}

export function placePart(target: Object3D, part: Part, timeline: Timeline, progress: number) {
  const { page } = timeline
  target.position.copy(part.position)
  target.quaternion.copy(part.rotation)

  for (let dock = part.subassembly; dock; dock = dock.parent) {
    if (page > dock.dockPage) continue
    const parked =
      page < dock.dockPage ? 1 : remaining(phaseProgress(timeline, Phase.Dock, progress))
    if (dock.hinge) {
      const { pivot, angle } = dock.hinge
      hingeRotation.setFromAxisAngle(Z, angle * parked)
      target.position.sub(pivot).applyQuaternion(hingeRotation).add(pivot)
      target.quaternion.premultiply(hingeRotation)
    }
    target.position.addScaledVector(dock.parkOffset, parked)
  }

  if (part.page !== page || part.phase === undefined) return

  const phaseTravelled = phaseProgress(timeline, part.phase, progress)
  const travelled = part.half ? inHalf(phaseTravelled, part.half) : phaseTravelled
  if (part.slotEntry) applySlotEntry(target, part.slotEntry, travelled)
  applyApproach(target, part, travelled)
}
