export const Phase = {
  SlotNuts: 0,
  Main: 1,
  Dock: 2,
  Washers: 3,
  Bolts: 4,
  InsideWashers: 5,
  LockNuts: 6,
  LastSlotNuts: 7,
  BracketCaps: 8,
  EndCaps: 9,
} as const

export type Phase = (typeof Phase)[keyof typeof Phase]

interface PhaseDetails {
  label: string
  seconds: number
  hasCloseUp: boolean
}

export const PHASE_DETAILS: Record<Phase, PhaseDetails> = {
  [Phase.SlotNuts]: { label: 'Tilt in the slot-nuts', seconds: 1.8, hasCloseUp: true },
  [Phase.Main]: { label: 'Position the brackets', seconds: 1.2, hasCloseUp: false },
  [Phase.Dock]: { label: 'Move the assembly into place', seconds: 1.6, hasCloseUp: false },
  [Phase.Washers]: { label: 'Add the washers', seconds: 0.8, hasCloseUp: true },
  [Phase.Bolts]: { label: 'Tighten the bolts', seconds: 1, hasCloseUp: true },
  [Phase.InsideWashers]: { label: 'Add the inside washers', seconds: 0.8, hasCloseUp: true },
  [Phase.LockNuts]: { label: 'Tighten the lock-nuts', seconds: 0.9, hasCloseUp: true },
  [Phase.LastSlotNuts]: { label: 'Add the last slot-nuts', seconds: 1.8, hasCloseUp: true },
  [Phase.BracketCaps]: { label: 'Press on the bracket caps', seconds: 0.9, hasCloseUp: true },
  [Phase.EndCaps]: { label: 'Press on the end-caps', seconds: 0.9, hasCloseUp: false },
}
