import { Quaternion, type BufferGeometry, type Vector3 } from 'three'
import { BRACKET_WALL, cornerBracket, slotNut } from '../scene/hardware'
import {
  X,
  Y,
  Z,
  move,
  negate,
  rotationFromAxes,
  rotationFromUp,
  scale,
} from '../scene/primitives'
import { Phase } from './phases'
import type { Part, Subassembly } from './types'

export type Side = 1 | -1
export type Layer = [partNumber: string, geometry: BufferGeometry]

export const SIDES: Side[] = [1, -1]
export const ALONG_X = new Quaternion().setFromAxisAngle(Y, Math.PI / 2)
export const STANDING = rotationFromAxes(negate(Z), X)
export const LYING_ACROSS = rotationFromAxes(negate(Y), X)

export const inwardFrom = (side: Side) => (side === 1 ? negate(Z) : Z)
export const outwardFrom = (side: Side) => (side === 1 ? Z : negate(Z))

export const part = (
  partNumber: string,
  page: number,
  geometry: BufferGeometry,
  position: Vector3,
  options: Partial<Pick<Part, 'rotation' | 'approach' | 'subassembly' | 'phase' | 'half'>> = {},
): Part => ({ partNumber, page, geometry, position, rotation: new Quaternion(), ...options })

export function nut(
  partNumber: string,
  page: number,
  surface: Vector3,
  normal: Vector3,
  slot: Vector3,
  subassembly?: Subassembly,
  phase: Phase = Phase.SlotNuts,
): Part {
  const across = normal.clone().cross(slot)
  return {
    partNumber,
    page,
    geometry: slotNut,
    position: move(surface, normal, -4.6),
    rotation: rotationFromAxes(across, normal),
    slotEntry: { normal, across },
    subassembly,
    phase,
  }
}

function thicknessOf(geometry: BufferGeometry) {
  geometry.computeBoundingBox()
  return geometry.boundingBox!.max.y
}

interface FastenOptions {
  /** How far from its place the first layer starts. */
  reach?: number
  half?: 1 | 2
  /**
   * For bolts inside a bracket: they enter from this side,
   * then drop into the hole from as far as the bolt is long.
   */
  enterFrom?: { offset: Vector3; lift: number }
}

export function fasten(
  page: number,
  surface: Vector3,
  normal: Vector3,
  layers: Layer[],
  subassembly?: Subassembly,
  { reach = 110, half, enterFrom }: FastenOptions = {},
): Part[] {
  let height = 0
  return layers.map(([partNumber, geometry], index) => {
    const position = move(surface, normal, height)
    height += thicknessOf(geometry)
    const isBolt = index === layers.length - 1
    const lift = scale(normal, isBolt ? (enterFrom?.lift ?? 0) : 1)
    return {
      ...part(partNumber, page, geometry, position, {
        approach: enterFrom
          ? lift.clone().addScaledVector(enterFrom.offset, 1 + 0.4 * index)
          : scale(normal, reach + 40 * index),
        rotation: rotationFromUp(normal),
        subassembly,
        phase: isBolt ? Phase.Bolts : Phase.Washers,
        half,
      }),
      approachTurn: enterFrom && lift,
    }
  })
}

export interface BracketKit {
  bracket: string
  nut: string
  layers: Layer[]
  geometry?: BufferGeometry
  wall?: number
}

export interface BracketOptions {
  corner: Vector3
  firstNormal: Vector3
  secondNormal: Vector3
  page: number
  dockPage: number
  nutPage?: number
  subassembly?: Subassembly
  firstSlot?: Vector3
  secondSlot?: Vector3
}

export function bracket(
  kit: BracketKit,
  {
    corner,
    firstNormal,
    secondNormal,
    page,
    dockPage,
    nutPage = dockPage,
    subassembly,
    firstSlot = secondNormal,
    secondSlot = firstNormal,
  }: BracketOptions,
): Part[] {
  const firstSurface = move(corner, secondNormal, 20)
  const secondSurface = move(corner, firstNormal, 20)
  const { geometry = cornerBracket, wall = BRACKET_WALL } = kit
  // Both sides on one Page: one after the other, because their paths cross in the corner.
  const halfOf = (half: 1 | 2, otherPage: number) => (otherPage === page ? half : undefined)
  const boltTo = (boltPage: number, surface: Vector3, normal: Vector3, half: 1 | 2) =>
    fasten(boltPage, move(surface, normal, wall), normal, kit.layers, subassembly, {
      half: halfOf(half, dockPage),
    })
  return [
    part(kit.bracket, page, geometry, corner, {
      approach: scale(firstNormal, 65),
      rotation: rotationFromAxes(firstNormal, secondNormal),
      subassembly,
      phase: Phase.Main,
    }),
    {
      ...nut(kit.nut, page, firstSurface, firstNormal, firstSlot, subassembly),
      half: halfOf(1, nutPage),
    },
    ...boltTo(page, firstSurface, firstNormal, 1),
    {
      ...nut(kit.nut, nutPage, secondSurface, secondNormal, secondSlot),
      half: halfOf(2, nutPage),
    },
    ...boltTo(dockPage, secondSurface, secondNormal, 2),
  ]
}
