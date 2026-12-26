import type { BufferGeometry, Quaternion, Vector3 } from 'three'
import type { Phase } from './phases'

export type Point = [x: number, y: number, z: number]

export interface StepItem {
  partNumber?: string
  label: string
  quantity: string
}

export interface Dimension {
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
  hasCloseUpFromBelow?: boolean
}

export interface Subassembly {
  dockPage: number
  parkOffset: Vector3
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
  slotEntry?: SlotEntry
  subassembly?: Subassembly
}

export interface Assembly {
  id: string
  name: string
  manufacturer: string
  manualUrl: string
  flipAxisHeight: number
  steps: Step[]
  loadModel: () => Promise<Part[]>
}
