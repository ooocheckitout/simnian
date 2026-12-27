import type { BufferGeometry, Quaternion, Vector3 } from 'three'
import type { Phase } from './phases'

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

export interface Assembly {
  id: string
  name: string
  manufacturer: string
  manualUrl: string
  flipAxisHeight: number
  steps: Step[]
  box: Box
  finishes: Finishes
  seatRailPages?: number[]
  loadModel: () => Promise<Part[]>
}
