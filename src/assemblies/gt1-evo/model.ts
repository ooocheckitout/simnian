import { Quaternion, type BufferGeometry, type Vector3 } from 'three'
import {
  WASHER_THICKNESS,
  bolt16,
  bolt20,
  bolt25,
  cornerBracket,
  cornerBracketCap,
  lockNut,
  rubberFoot,
  slotNut,
  washer,
} from '../../scene/hardware'
import {
  X,
  Y,
  Z,
  move,
  negate,
  rotationFromAxes,
  rotationFromUp,
  scale,
  vector,
} from '../../scene/primitives'
import { Phase } from '../phases'
import type { Part, Subassembly } from '../types'
import {
  crossBar,
  longRail,
  pedalDeck,
  pedalPost,
  pivotPlate,
  postEndCap,
  railEndCap,
  seatRail,
  seatRailEndCap,
  shifterArm,
  upright,
  wheelDeck,
} from './geometry'

type Side = 1 | -1

const SIDES: Side[] = [1, -1]
const BRACKET_WALL = 2.3
const DECK_PLATE = 4

const ALONG_X = new Quaternion().setFromAxisAngle(Y, Math.PI / 2)
const STANDING = rotationFromAxes(negate(Z), X)

const inwardFrom = (side: Side) => (side === 1 ? negate(Z) : Z)
const outwardFrom = (side: Side) => (side === 1 ? Z : negate(Z))

const part = (
  partNumber: string,
  page: number,
  geometry: BufferGeometry,
  position: Vector3,
  options: Partial<Pick<Part, 'rotation' | 'approach' | 'subassembly' | 'phase'>> = {},
): Part => ({ partNumber, page, geometry, position, rotation: new Quaternion(), ...options })

function nut(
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

function washerAndBolt(
  page: number,
  surface: Vector3,
  normal: Vector3,
  plateThickness: number,
  subassembly?: Subassembly,
): Part[] {
  const rotation = rotationFromUp(normal)
  return [
    part('A22', page, washer, move(surface, normal, plateThickness), {
      approach: scale(normal, 110),
      rotation,
      subassembly,
      phase: Phase.Washers,
    }),
    part('A17', page, bolt16, move(surface, normal, plateThickness + WASHER_THICKNESS), {
      approach: scale(normal, 150),
      rotation,
      subassembly,
      phase: Phase.Bolts,
    }),
  ]
}

interface BracketOptions {
  corner: Vector3
  firstNormal: Vector3
  secondNormal: Vector3
  page: number
  subassembly: Subassembly
  capPage: number
  dockNutPage?: number
  firstSlot?: Vector3
  secondSlot?: Vector3
}

function bracket({
  corner,
  firstNormal,
  secondNormal,
  page,
  subassembly,
  capPage,
  dockNutPage = subassembly.dockPage,
  firstSlot = secondNormal,
  secondSlot = firstNormal,
}: BracketOptions): Part[] {
  const { dockPage } = subassembly
  const rotation = rotationFromAxes(firstNormal, secondNormal)
  const firstSurface = move(corner, secondNormal, 20)
  const secondSurface = move(corner, firstNormal, 20)
  return [
    part('A11', page, cornerBracket, corner, {
      approach: scale(firstNormal, 65),
      rotation,
      subassembly,
      phase: Phase.Main,
    }),
    nut('A28', page, firstSurface, firstNormal, firstSlot, subassembly),
    ...washerAndBolt(page, firstSurface, firstNormal, BRACKET_WALL, subassembly),
    nut('A28', dockNutPage, secondSurface, secondNormal, secondSlot),
    ...washerAndBolt(dockPage, secondSurface, secondNormal, BRACKET_WALL, subassembly),
    part('A12', capPage, cornerBracketCap, corner, {
      approach: move(scale(firstNormal, 60), secondNormal, 60),
      rotation,
      subassembly: capPage === dockPage ? subassembly : undefined,
      phase: Phase.BracketCaps,
    }),
  ]
}

function longRailParts(side: Side): Part[] {
  const z = side * 270
  const down = negate(Y)
  return [
    part('A1', 3, longRail, vector(675, 40, z), { rotation: ALONG_X }),
    part('A13', 6, railEndCap, vector(-2.5, 40, z), {
      approach: vector(-90, 0, 0),
      phase: Phase.EndCaps,
    }),
    part('A13', 6, railEndCap, vector(1352.5, 40, z), {
      approach: vector(90, 0, 0),
      phase: Phase.EndCaps,
    }),
    ...[136, 1214].flatMap((x) => [
      nut('B3', 6, vector(x, 0, z), down, X),
      part('B1', 6, rubberFoot, vector(x, 0, z), {
        approach: vector(0, -60, 0),
        phase: Phase.Main,
      }),
      part('B2', 6, bolt20, vector(x, -10, z), {
        approach: vector(0, -125, 0),
        rotation: rotationFromUp(down),
        phase: Phase.Bolts,
      }),
    ]),
  ]
}

function crossBarParts(): Part[] {
  const subassembly = { dockPage: 5, parkOffset: vector(0, 220, 0) }
  const bars = [
    { x: 20, bracketX: 40, facing: X },
    { x: 480, bracketX: 460, facing: negate(X) },
  ]
  return bars.flatMap(({ x, bracketX, facing }) => [
    part('A3', 4, crossBar, vector(x, 40, 0), { subassembly }),
    ...SIDES.flatMap((side) =>
      [20, 60].flatMap((y) =>
        bracket({
          corner: vector(bracketX, y, side * 250),
          firstNormal: facing,
          secondNormal: inwardFrom(side),
          page: 4,
          subassembly,
          capPage: 6,
          dockNutPage: 3,
        }),
      ),
    ),
  ])
}

function seatRailParts(side: Side): Part[] {
  const subassembly = { dockPage: 8, parkOffset: vector(0, 200, 0) }
  return [
    part('A6', 7, seatRail, vector(250, 100, side * 210), { rotation: ALONG_X, subassembly }),
    ...[20, 480].flatMap((x) =>
      bracket({
        corner: vector(x, 80, side * 190),
        firstNormal: inwardFrom(side),
        secondNormal: Y,
        page: 7,
        subassembly,
        capPage: 8,
        firstSlot: X,
      }),
    ),
    part('A14', 8, seatRailEndCap, vector(-2.5, 100, side * 210), {
      approach: vector(-80, 0, 0),
      subassembly,
      phase: Phase.EndCaps,
    }),
    part('A14', 8, seatRailEndCap, vector(502.5, 100, side * 210), {
      approach: vector(80, 0, 0),
      subassembly,
      phase: Phase.EndCaps,
    }),
  ]
}

function uprightParts(side: Side): Part[] {
  const z = side * 270
  const subassembly = { dockPage: 10, parkOffset: vector(0, 230, 0) }
  const shared = { secondNormal: Y, page: 9, subassembly, capPage: 11 }
  return [
    part('A2', 9, upright, vector(880, 370, z), { rotation: STANDING, subassembly }),
    ...bracket({ ...shared, corner: vector(840, 80, z), firstNormal: negate(X) }),
    ...bracket({ ...shared, corner: vector(920, 80, z), firstNormal: X }),
    nut('A28', 11, vector(900, 120, side * 250), inwardFrom(side), Y),
    part('A13', 14, postEndCap, vector(880, 662.5, z), {
      approach: vector(0, 90, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function wheelBeamParts(): Part[] {
  const subassembly = { dockPage: 13, parkOffset: vector(0, 230, 0) }
  return [
    part('A3', 12, crossBar, vector(860, 620, 0), { subassembly }),
    ...SIDES.flatMap((side) => {
      const shared = {
        secondNormal: inwardFrom(side),
        page: 12,
        subassembly,
        capPage: 14,
        dockNutPage: 11,
      }
      return [
        ...bracket({
          ...shared,
          corner: vector(880, 640, side * 250),
          firstNormal: X,
          secondSlot: Y,
        }),
        ...bracket({
          ...shared,
          corner: vector(860, 580, side * 250),
          firstNormal: negate(Y),
        }),
      ]
    }),
  ]
}

function wheelDeckParts(): Part[] {
  const subassembly = { dockPage: 16, parkOffset: vector(-260, 60, 0) }
  const seatward = negate(X)
  return [
    part('A8', 15, wheelDeck(), vector(0, 0, 0), { subassembly }),
    ...SIDES.flatMap((side) => {
      const outward = outwardFrom(side)
      const outside = { rotation: rotationFromUp(outward), subassembly }
      const inside = { rotation: rotationFromUp(negate(outward)), subassembly }
      return [
        part(side === 1 ? 'A10' : 'A9', 15, pivotPlate(side), vector(0, 0, 0), {
          approach: scale(outward, 60),
          subassembly,
          phase: Phase.Main,
        }),
        ...[605, 642].flatMap((y) => [
          part('A22', 15, washer, vector(802, y, side * 154), {
            ...outside,
            approach: scale(outward, 95),
            phase: Phase.Washers,
          }),
          part('A15', 15, bolt25, vector(802, y, side * 155.6), {
            ...outside,
            approach: scale(outward, 135),
            phase: Phase.Bolts,
          }),
          part('A22', 15, washer, vector(802, y, side * 146), {
            ...inside,
            approach: scale(outward, -40),
            phase: Phase.InsideWashers,
          }),
          part('A25', 15, lockNut, vector(802, y, side * 144.4), {
            ...inside,
            approach: scale(outward, -70),
            phase: Phase.LockNuts,
          }),
        ]),
        ...[600, 640].flatMap((y) => {
          const surface = vector(840, y, side * 182)
          return [
            nut('A28', 16, surface, seatward, Z),
            ...washerAndBolt(16, surface, seatward, DECK_PLATE, subassembly),
          ]
        }),
      ]
    }),
  ]
}

function pedalPostParts(side: Side): Part[] {
  const z = side * 270
  const subassembly = { dockPage: 18, parkOffset: vector(0, 180, 0) }
  return [
    part('A5', 17, pedalPost, vector(1310, 180, z), { rotation: STANDING, subassembly }),
    part('A13', 17, postEndCap, vector(1310, 282.5, z), {
      approach: vector(0, 80, 0),
      subassembly,
      phase: Phase.EndCaps,
    }),
    ...bracket({
      corner: vector(1270, 80, z),
      firstNormal: negate(X),
      secondNormal: Y,
      page: 17,
      subassembly,
      capPage: 18,
    }),
    nut(
      'A28',
      18,
      vector(1290, 190, side * 250),
      inwardFrom(side),
      Y,
      subassembly,
      Phase.LastSlotNuts,
    ),
  ]
}

function pedalDeckParts(): Part[] {
  return [
    part('A7', 19, pedalDeck(), vector(900, 120, 0), {
      approach: vector(350, 250, 0),
      phase: Phase.Main,
    }),
    ...SIDES.flatMap((side) => [
      ...washerAndBolt(19, vector(900, 120, side * 247), inwardFrom(side), DECK_PLATE),
      ...washerAndBolt(19, vector(1290, 190, side * 247), inwardFrom(side), DECK_PLATE),
    ]),
  ]
}

function shifterArmParts(): Part[] {
  const subassembly = { dockPage: 21, parkOffset: vector(-200, 0, 0) }
  const shared = { secondNormal: negate(X), page: 20, subassembly, capPage: 21 }
  return [
    part('A4', 20, shifterArm, vector(640, 365, 270), { rotation: ALONG_X, subassembly }),
    part('A13', 20, railEndCap, vector(437.5, 365, 270), {
      approach: vector(-80, 0, 0),
      subassembly,
      phase: Phase.EndCaps,
    }),
    ...bracket({ ...shared, corner: vector(840, 405, 270), firstNormal: Y }),
    ...bracket({ ...shared, corner: vector(840, 325, 270), firstNormal: negate(Y) }),
  ]
}

export const buildModel = (): Part[] => [
  ...SIDES.flatMap(longRailParts),
  ...crossBarParts(),
  ...SIDES.flatMap(seatRailParts),
  ...SIDES.flatMap(uprightParts),
  ...wheelBeamParts(),
  ...wheelDeckParts(),
  ...SIDES.flatMap(pedalPostParts),
  ...pedalDeckParts(),
  ...shifterArmParts(),
]
