import { Quaternion, type BufferGeometry, type Vector3 } from 'three'
import { cornerBracket, slotNut } from '../scene/hardware'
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

const BRACKET_WALL = 2.3

export const inwardFrom = (side: Side) => (side === 1 ? negate(Z) : Z)
export const outwardFrom = (side: Side) => (side === 1 ? Z : negate(Z))

export const part = (
  partNumber: string,
  page: number,
  geometry: BufferGeometry,
  position: Vector3,
  options: Partial<Pick<Part, 'rotation' | 'approach' | 'subassembly' | 'phase'>> = {},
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

export function fasten(
  page: number,
  surface: Vector3,
  normal: Vector3,
  layers: Layer[],
  subassembly?: Subassembly,
): Part[] {
  let height = 0
  return layers.map(([partNumber, geometry], index) => {
    const position = move(surface, normal, height)
    height += thicknessOf(geometry)
    return part(partNumber, page, geometry, position, {
      approach: scale(normal, 110 + 40 * index),
      rotation: rotationFromUp(normal),
      subassembly,
      phase: index === layers.length - 1 ? Phase.Bolts : Phase.Washers,
    })
  })
}

export interface BracketKit {
  bracket: string
  nut: string
  layers: Layer[]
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
  const boltTo = (boltPage: number, surface: Vector3, normal: Vector3) =>
    fasten(boltPage, move(surface, normal, BRACKET_WALL), normal, kit.layers, subassembly)
  return [
    part(kit.bracket, page, cornerBracket, corner, {
      approach: scale(firstNormal, 65),
      rotation: rotationFromAxes(firstNormal, secondNormal),
      subassembly,
      phase: Phase.Main,
    }),
    nut(kit.nut, page, firstSurface, firstNormal, firstSlot, subassembly),
    ...boltTo(page, firstSurface, firstNormal),
    nut(kit.nut, nutPage, secondSurface, secondNormal, secondSlot),
    ...boltTo(dockPage, secondSurface, secondNormal),
  ]
}
