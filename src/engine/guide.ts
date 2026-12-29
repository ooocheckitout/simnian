import type { BufferGeometry, Quaternion, Vector3 } from 'three'
import type { Component } from 'vue'
import { findGuide } from '../routes'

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

export type Point = [x: number, y: number, z: number]

export interface StepItem {
  partNumber?: string
  label: string
  quantity: string
}

interface Dimension {
  from: Point
  to: Point
  label: string
}

export interface Step {
  page: number
  title: string
  description: string
  items: StepItem[]
  itemsTitle?: string
  buildTwice?: boolean
  quote?: { text: string; page: number }
  dimension?: Dimension
  phaseLabels?: Partial<Record<Phase, string>>
  viewDirection: Point
  isFinished?: boolean
  isFocused?: boolean
  isFlipped?: boolean
  /** Lies on its left side, so the underside faces the viewer. */
  isOnItsSide?: boolean
  hasCloseUpFromBelow?: boolean
}

export interface Subassembly {
  dockPage: number
  parkOffset: Vector3
  /** Parks turned around a hinge along Z, by an angle in radians. */
  hinge?: { pivot: Vector3; angle: number }
  /** The larger Subassembly this one docks into, when that is still parked. */
  parent?: Subassembly
}

export interface SlotEntry {
  normal: Vector3
  across: Vector3
}

export interface Part {
  partNumber: string
  page: number
  geometry: BufferGeometry
  position: Vector3
  rotation: Quaternion
  phase?: Phase
  approach?: Vector3
  /** The offset where the Approach turns, for a Part that enters a bracket from the side. */
  approachTurn?: Vector3
  /** Moves in the first or the second half of its Phase, when both at once would collide. */
  half?: 1 | 2
  slotEntry?: SlotEntry
  subassembly?: Subassembly
}

export type Finish = 'profile' | 'plate' | 'cap' | 'strip' | 'steel'

/** The first pattern that matches a Part Number sets its Finish. Anything else is steel. */
export type Finishes = Partial<Record<Finish, RegExp>>

export type ToolPicture = 'hex-key' | 'spanner' | 'screwdriver' | 'mallet' | 'tape-measure'

export interface Tool {
  picture: ToolPicture
  name: string
  label: string
  size?: string
}

export interface BoxPart {
  partNumber: string
  name: string
  quantity: number
  /** Borrows the picture of a similar Part that is in the Model. */
  picture?: { partNumber: string; scale?: number }
}

export interface Box {
  page: number
  tools: Tool[]
  groups: { name: string; parts: BoxPart[] }[]
}

/** What the routes and the start page know about a guide without loading it. */
export interface GuideEntry {
  id: string
  name: string
  manufacturer: string
  stepCount: number
  page: () => Promise<{ default: Component; guide: Guide }>
}

interface GuideContent {
  /** Title and description in search results and shared links. */
  title: string
  description: string
  /** The Part Numbers on the parts sheet, in order. */
  partNumbers: string[]
  flipAxisHeight: number
  steps: Step[]
  box: Box
  finishes: Finishes
  seatRailPages?: number[]
  loadModel: () => Promise<Part[]>
}

export interface Guide extends GuideEntry, GuideContent {
  manualUrl: string
  pictures: {
    /** One moment of the build, for search results and shared links. */
    cover: string
    /** The whole build, animated. */
    build: string
    partsSheet: string
    stepsSheet: string
    manualPage: (page: number) => string | undefined
  }
}

/** Joins what a page writes with its entry in `routes.ts` and its files in `src/assets/<id>`. */
export function defineGuide({
  id,
  files,
  ...content
}: GuideContent & { id: string; files: Record<string, string> }): Guide {
  const url = (file: string) => {
    const found = files[`../assets/${id}/${file}`]
    if (!found) throw new Error(`src/assets/${id}/${file} is missing`)
    return found
  }
  return {
    ...findGuide(id)!,
    ...content,
    manualUrl: url('manual.pdf'),
    pictures: {
      cover: url('cover.webp'),
      build: url('build.gif'),
      partsSheet: url('parts.webp'),
      stepsSheet: url('steps.webp'),
      manualPage: (page) => files[`../assets/${id}/page-${page}.webp`],
    },
  }
}

export const item = (partNumber: string, label: string, quantity: string): StepItem => ({
  partNumber,
  label,
  quantity,
})

export const boxPart = (
  partNumber: string,
  name: string,
  quantity: number,
  picture?: BoxPart['picture'],
): BoxPart => ({ partNumber, name: name.replace(/ mm$/, '\u00a0mm'), quantity, picture })

// The grids that `src/dev/pictures.ts` draws.
export const BUILD_SHEET = { columns: 4, count: 12 }
export const PARTS_COLUMNS = 8
export const STEPS_COLUMNS = 6
