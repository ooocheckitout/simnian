import type { Vector3 } from 'three'
import { Phase, type Part, type Subassembly } from '../engine/guide'
import {
  bolt16,
  bolt20,
  bolt25,
  cornerBracketCap,
  lockNut,
  profile,
  rubberFoot,
  washer,
} from '../engine/hardware'
import {
  ALONG_X,
  bracket as sharedBracket,
  fasten,
  inwardFrom,
  nut,
  outwardFrom,
  part,
  SIDES,
  STANDING,
  type BracketKit,
  type BracketOptions,
  type Layer,
  type Side,
} from '../engine/parts'
import {
  box,
  cut,
  drill,
  extrude,
  extrudeAlong,
  merge,
  move,
  negate,
  polygon,
  rectangle,
  rotationFromAxes,
  rotationFromUp,
  scale,
  vector,
  X,
  Y,
  Z,
  type Hole,
} from '../engine/primitives'

const longRail = profile(80, 1350)
const upright = profile(80, 580)
const crossBar = profile(80, 500)
const shifterArm = profile(80, 400)
const pedalPost = profile(80, 200)
const seatRail = profile(40, 500)

const railEndCap = box(5, 80, 40)
const seatRailEndCap = box(5, 40, 40)
const postEndCap = box(80, 5, 40)

const PLATE_THICKNESS = 4

function wheelDeck() {
  const mountingHoles = [625, 670, 715, 760].flatMap((x) =>
    [-100, -60, -25, 25, 60, 100].map((z): Hole => [x, z, 4.5]),
  )
  const top = drill(polygon(rectangle(590, -150, 832, 150)), ...mountingHoles)
  const arm = drill(
    polygon([
      [590, 672],
      [590, 652],
      [785, 588],
      [830, 588],
      [830, 672],
    ]),
    [802, 605, 4.5],
    [802, 642, 4.5],
  )
  return merge([
    extrude(top, PLATE_THICKNESS)
      .rotateX(Math.PI / 2)
      .translate(0, 674, 0),
    extrude(arm, PLATE_THICKNESS).translate(0, 0, 148),
    extrude(arm, PLATE_THICKNESS).translate(0, 0, -148),
  ])
}

function pivotPlate(side: 1 | -1) {
  const plate = cut(
    drill(polygon(rectangle(780, 584, 836, 664)), [802, 642, 4.5]),
    rectangle(794, 600.5, 811, 609.5),
  )
  const flangeStart = side === 1 ? 150 : -200
  const flange = drill(
    polygon(rectangle(584, flangeStart, 664, flangeStart + 50)),
    [600, side * 182, 4.5],
    [640, side * 182, 4.5],
  )
  return merge([
    extrude(plate, PLATE_THICKNESS).translate(0, 0, side * 152),
    extrudeAlong(flange, PLATE_THICKNESS, Y, Z, vector(836, 0, 0)),
  ])
}

function pedalDeck() {
  const top = polygon(rectangle(-45, -243, 435, 243))
  for (const x of [300, 330, 360, 400]) {
    for (const z of [-205, -100, 5, 110]) cut(top, rectangle(x - 4, z, x + 4, z + 92))
  }
  const side = polygon([
    [-45, -18],
    [-10, -22],
    [435, -22],
    [435, 32],
    [-45, 32],
  ])
  cut(side, rectangle(-20, -5, 110, 5))
  cut(side, rectangle(140, -5, 260, 5))
  cut(side, rectangle(290, -5, 415, 5))
  return merge([
    extrude(top, PLATE_THICKNESS)
      .rotateX(Math.PI / 2)
      .translate(0, 32, 0),
    extrude(side, PLATE_THICKNESS).translate(0, 0, 245),
    extrude(side, PLATE_THICKNESS).translate(0, 0, -245),
  ]).rotateZ(Math.atan2(70, 390))
}

const DECK_PLATE = 4
const WASHER_AND_BOLT: Layer[] = [
  ['A22', washer],
  ['A17', bolt16],
]
const BRACKET_KIT: BracketKit = { bracket: 'A11', nut: 'A28', layers: WASHER_AND_BOLT }

const washerAndBolt = (
  page: number,
  surface: Vector3,
  normal: Vector3,
  subassembly?: Subassembly,
) => fasten(page, move(surface, normal, DECK_PLATE), normal, WASHER_AND_BOLT, subassembly)

interface CappedBracketOptions extends Omit<BracketOptions, 'dockPage'> {
  subassembly: Subassembly
  capPage: number
}

function bracket({ capPage, ...options }: CappedBracketOptions): Part[] {
  const { corner, firstNormal, secondNormal, subassembly } = options
  const { dockPage } = subassembly
  return [
    ...sharedBracket(BRACKET_KIT, { ...options, dockPage }),
    part('A12', capPage, cornerBracketCap, corner, {
      approach: move(scale(firstNormal, 60), secondNormal, 60),
      rotation: rotationFromAxes(firstNormal, secondNormal),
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
          nutPage: 3,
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
        nutPage: 11,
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
            ...washerAndBolt(16, surface, seatward, subassembly),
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
      ...washerAndBolt(19, vector(900, 120, side * 247), inwardFrom(side)),
      ...washerAndBolt(19, vector(1290, 190, side * 247), inwardFrom(side)),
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
