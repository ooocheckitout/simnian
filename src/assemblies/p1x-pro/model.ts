import { Quaternion } from 'three'
import { capBolt, flatBolt, washer } from '../../scene/hardware'
import { X, Y, Z, move, negate, rotationFromAxes, scale, vector } from '../../scene/primitives'
import {
  ALONG_X,
  LYING_ACROSS,
  SIDES,
  STANDING,
  fasten,
  inwardFrom,
  nut,
  outwardFrom,
  part,
  type Layer,
  type Side,
} from '../parts'
import { Phase } from '../phases'
import type { Part } from '../types'
import {
  ARM_BOLT_HEIGHTS,
  BOX_WALL,
  DECK_PROFILE_BOLTS_X,
  DECK_RAIL_BOLTS_X,
  FOOT_BOLT_DEPTH,
  FOOT_PLATE_THICKNESS,
  FOOT_REACH,
  LEAN,
  LONG_RAIL_X,
  POST_BOLTS_X,
  POST_LENGTH,
  SEAT_CROSS_BEAM_X,
  SEAT_RAIL_X,
  SIDE_ARM_BOTTOM,
  SIDE_ARM_END,
  UPRIGHT_BOLT_HEIGHTS,
  UPRIGHT_FOOT_X,
  UPRIGHT_PLATE_BOLTS,
  capWasher,
  cornerBlock,
  crossBeam,
  deckBracket,
  foot,
  footNut,
  footPlate,
  footWasher,
  frontDeckProfile,
  longRail,
  longRailEndCap,
  rearBeam,
  rearDeckProfile,
  seatRail,
  seatRailEndCap,
  sideArm,
  sideArmBracket,
  sideArmEndCap,
  sidePlate,
  sidePost,
  sidePostBracket,
  sidePostEndCap,
  upright,
  uprightEndCap,
  uprightFaceX,
  uprightPlate,
  wheelDeck,
} from './geometry'

const RAIL_HEIGHT = 160
const SLOT_HEIGHTS = [20, 140]
const DOWN = negate(Y)
const SEATWARD = negate(X)

const LEANING = new Quaternion().setFromAxisAngle(Z, LEAN)
const LEANING_PROFILE = LEANING.clone().multiply(STANDING)
const LEAN_UP = Y.clone().applyQuaternion(LEANING)
const LEAN_FORWARD = X.clone().applyQuaternion(LEANING)
const leanOffset = (height: number) => height * Math.tan(LEAN)

const CROSS_BEAM_BOLT: Layer[] = [
  ['B18', washer],
  ['B13', capBolt(40)],
]
const CORNER_BOLT: Layer[] = [['B15', capBolt(20)]]
const FOOT_BOLT: Layer[] = [['B23', capBolt(25)]]
const PLATE_BOLT: Layer[] = [['B16', flatBolt(20)]]
const RAIL_BOLT: Layer[] = [
  ['B17', capWasher],
  ['B18', washer],
  ['B14', capBolt(25)],
]
const SIDE_MOUNT_BOLT: Layer[] = [
  ['B19', washer],
  ['B14', capBolt(25)],
]
const DECK_PROFILE_BOLT: Layer[] = [
  ['C8', capWasher],
  ['C9', washer],
  ['C5', capBolt(30)],
]
const DECK_RAIL_BOLT: Layer[] = [
  ['C8', capWasher],
  ['C9', washer],
  ['C4', capBolt(40)],
]
const LONG_WHEEL_DECK_BOLT: Layer[] = [
  ['D4', washer],
  ['D2', capBolt(50)],
]
const SHORT_WHEEL_DECK_BOLT: Layer[] = [
  ['D4', washer],
  ['D3', capBolt(20)],
]

function frameParts(): Part[] {
  return [
    part('A2', 3, crossBeam, vector(SEAT_CROSS_BEAM_X, 80, 0)),
    ...SIDES.flatMap((side) => [
      part('A1', 3, longRail(side), vector(LONG_RAIL_X, 80, side * 270), { rotation: ALONG_X }),
      ...SLOT_HEIGHTS.flatMap((y) =>
        fasten(
          3,
          vector(SEAT_CROSS_BEAM_X, y, side * 276),
          outwardFrom(side),
          CROSS_BEAM_BOLT,
        ),
      ),
      part('B4', 5, longRailEndCap, vector(1392.5, 80, side * 270), {
        approach: vector(90, 0, 0),
        phase: Phase.EndCaps,
      }),
    ]),
  ]
}

function rearBeamParts(): Part[] {
  const subassembly = { dockPage: 5, parkOffset: vector(-220, 0, 0) }
  return [
    part('A3', 4, rearBeam, vector(20, 80, 0), { subassembly }),
    ...SIDES.flatMap((side) => {
      const outward = outwardFrom(side)
      return [
        part('B3', 4, cornerBlock, vector(40, 80, side * 245), {
          approach: scale(outward, 90),
          rotation: rotationFromAxes(SEATWARD, outward),
          subassembly,
          phase: Phase.Main,
        }),
        ...SLOT_HEIGHTS.flatMap((y) => [
          ...fasten(4, vector(20, y, side * 251), outward, CORNER_BOLT, subassembly),
          ...fasten(5, vector(34, y, side * 270), SEATWARD, CORNER_BOLT, subassembly),
        ]),
      ]
    }),
  ]
}

function footParts(side: Side, toEnd: Side): Part[] {
  const subassembly = { dockPage: 7, parkOffset: vector(0, -230, 0) }
  const x = toEnd === 1 ? 1310 : 130
  const z = side * 270
  const stud = vector(x + toEnd * 30, 0, side * (270 + FOOT_REACH))
  const threadOn = { approach: vector(0, -190, 0), subassembly, phase: Phase.Main }
  const mirrored = side === 1 ? toEnd : (-toEnd as Side)
  return [
    ...[-30, 30].flatMap((offset) => [
      nut('B26', 5, vector(x + offset, 0, z), DOWN, X),
      ...fasten(7, vector(x + offset, FOOT_BOLT_DEPTH - FOOT_PLATE_THICKNESS, z), DOWN, FOOT_BOLT, subassembly),
    ]),
    part('B21', 6, footPlate(mirrored), vector(x, 0, z), {
      rotation: rotationFromAxes(scale(X, side), Y),
      subassembly,
    }),
    part('B22', 6, foot, stud, threadOn),
    part('B25', 6, footNut, move(stud, Y, -FOOT_PLATE_THICKNESS - 16), threadOn),
    part('B24', 6, footWasher, move(stud, Y, -FOOT_PLATE_THICKNESS - 3), threadOn),
    part('B24', 6, footWasher, stud, {
      approach: vector(0, 110, 0),
      subassembly,
      phase: Phase.Washers,
    }),
    part('B25', 6, footNut, move(stud, Y, 3), {
      approach: vector(0, 150, 0),
      subassembly,
      phase: Phase.LockNuts,
    }),
  ]
}

function seatRailParts(side: Side): Part[] {
  const z = side * 210
  return [
    part('A5', 8, seatRail, vector(SEAT_RAIL_X, 180, z), {
      approach: vector(0, 100, 0),
      rotation: ALONG_X,
      phase: Phase.Main,
    }),
    ...[20, SEAT_CROSS_BEAM_X].flatMap((x) => [
      nut('B20', 8, vector(x, RAIL_HEIGHT, z), Y, Z),
      ...fasten(8, vector(x, 186, z), Y, CROSS_BEAM_BOLT, undefined, { reach: 180 }),
    ]),
    part('B8', 8, seatRailEndCap, vector(-2.5, 180, z), {
      approach: vector(-80, 0, 0),
      phase: Phase.EndCaps,
    }),
    part('B8', 8, seatRailEndCap, vector(502.5, 180, z), {
      approach: vector(80, 0, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function pedalDeckParts(): Part[] {
  const subassembly = { dockPage: 10, parkOffset: vector(0, 320, 0) }
  const lying = { rotation: LYING_ACROSS, subassembly }
  return [
    part('C2', 9, rearDeckProfile, vector(1160, 208, 0), lying),
    part('C1', 9, frontDeckProfile, vector(1310, 208, 0), lying),
    ...SIDES.flatMap((side) => {
      const outward = outwardFrom(side)
      const inward = inwardFrom(side)
      return [
        part('C3', 9, deckBracket(side), vector(0, 0, side * 237.5), {
          approach: scale(outward, 90),
          subassembly,
          phase: Phase.Main,
        }),
        ...DECK_PROFILE_BOLTS_X.flatMap((x) =>
          fasten(9, vector(x, 208, side * 240), outward, DECK_PROFILE_BOLT, subassembly),
        ),
        ...DECK_RAIL_BOLTS_X.flatMap((x) => [
          nut('C10', 10, vector(x, 140, side * 250), inward, X),
          ...fasten(10, vector(x, 140, side * 225), inward, DECK_RAIL_BOLT),
        ]),
      ]
    }),
  ]
}

const UPRIGHT_FOOT = vector(UPRIGHT_FOOT_X, 0, 320)
const UPRIGHT_LENGTH = 850

const onUpright = (along: number, forward: number, z: number) =>
  move(move(UPRIGHT_FOOT, LEAN_UP, along), LEAN_FORWARD, forward).setZ(z)

function uprightParts(side: Side): Part[] {
  const outward = outwardFrom(side)
  const inward = inwardFrom(side)
  const subassembly = { dockPage: 12, parkOffset: scale(outward, 240) }
  const top = onUpright(UPRIGHT_LENGTH, 0, side * 320)
  return [
    part('A4', 11, upright, onUpright(UPRIGHT_LENGTH / 2, 0, side * 320), {
      rotation: LEANING_PROFILE,
      subassembly,
    }),
    part('B5', 11, uprightEndCap, move(top, Y, 2.5), {
      approach: scale(LEAN_UP, 90),
      subassembly,
      phase: Phase.EndCaps,
    }),
    part('B5', 11, uprightEndCap, vector(UPRIGHT_FOOT.x, -2.5, side * 320), {
      approach: scale(LEAN_UP, -90),
      subassembly,
      phase: Phase.EndCaps,
    }),
    part(
      side === 1 ? 'B10' : 'B9',
      11,
      uprightPlate(side === 1 ? -1 : 1),
      vector(UPRIGHT_FOOT.x - leanOffset(80), 80, side * 295),
      { approach: scale(inward, 80), subassembly, phase: Phase.Main },
    ),
    ...UPRIGHT_PLATE_BOLTS.flatMap(({ along, forward }) => [
      nut('B20', 11, onUpright(along, forward, side * 300), inward, LEAN_UP, subassembly),
      ...fasten(11, onUpright(along, forward, side * 290), inward, PLATE_BOLT, subassembly),
    ]),
    ...SLOT_HEIGHTS.flatMap((y) =>
      [-80, 80].flatMap((offset) => {
        const x = UPRIGHT_FOOT.x - leanOffset(y) + offset
        return [
          nut('B20', 12, vector(x, y, side * 290), outward, X),
          ...fasten(12, vector(x, y, side * 300), outward, RAIL_BOLT, subassembly),
        ]
      }),
    ),
  ]
}

function wheelDeckParts(): Part[] {
  const along = 760
  // The bolts wait inside the deck, so they come down with it.
  const subassembly = { dockPage: 13, parkOffset: scale(LEAN_UP, 240) }
  return [
    part('D1', 13, wheelDeck, onUpright(along, 0, 0), { rotation: LEANING, subassembly }),
    ...SIDES.flatMap((side) => {
      const inward = inwardFrom(side)
      return [
        nut('D5', 13, onUpright(along + 20, 40, side * 300), inward, LEAN_UP),
        nut('D5', 13, onUpright(along + 20, -40, side * 300), inward, LEAN_UP),
        ...fasten(13, onUpright(along + 20, 40, side * 266), inward, LONG_WHEEL_DECK_BOLT, subassembly),
        ...fasten(13, onUpright(along + 20, -40, side * 292), inward, SHORT_WHEEL_DECK_BOLT, subassembly),
      ]
    }),
  ]
}

const SIDE_MOUNT_Z = 320
const SIDE_ARM_Y = SIDE_ARM_BOTTOM + 40
const SIDE_ARM_LENGTH = 650
const POST_FOOT = vector(300, 100, SIDE_MOUNT_Z)
const INTO_BOX = { offset: vector(0, 0, 110), lift: 25.5 }

const onPost = (along: number, forward: number, z = SIDE_MOUNT_Z) =>
  move(move(POST_FOOT, LEAN_UP, along), LEAN_FORWARD, forward).setZ(z)

function sideArmParts(): Part[] {
  const subassembly = { dockPage: 22, parkOffset: vector(-200, 90, 0) }
  const againstUpright = negate(LEAN_FORWARD)
  return [
    part('B1', 19, sideArm, vector(SIDE_ARM_END - SIDE_ARM_LENGTH / 2, SIDE_ARM_Y, SIDE_MOUNT_Z), {
      rotation: ALONG_X,
      subassembly,
    }),
    part('B7', 19, sideArmEndCap, vector(SIDE_ARM_END - SIDE_ARM_LENGTH - 2.5, SIDE_ARM_Y, SIDE_MOUNT_Z), {
      approach: vector(-90, 0, 0),
      subassembly,
      phase: Phase.EndCaps,
    }),
    part('B12', 19, sideArmBracket, vector(0, 0, SIDE_MOUNT_Z), {
      approach: vector(90, 0, 0),
      subassembly,
      phase: Phase.Main,
    }),
    ...ARM_BOLT_HEIGHTS.flatMap((y) =>
      fasten(19, vector(SIDE_ARM_END + BOX_WALL, y, SIDE_MOUNT_Z), X, SIDE_MOUNT_BOLT, subassembly, {
        enterFrom: INTO_BOX,
      }),
    ),
    ...UPRIGHT_BOLT_HEIGHTS.flatMap((y) => {
      const surface = vector(uprightFaceX(y), y, SIDE_MOUNT_Z)
      return [
        nut('B20', 21, surface, againstUpright, LEAN_UP),
        ...fasten(
          22,
          move(surface, againstUpright, BOX_WALL),
          againstUpright,
          SIDE_MOUNT_BOLT,
          subassembly,
          { enterFrom: INTO_BOX },
        ),
      ]
    }),
    ...POST_BOLTS_X.flatMap((x) => [
      nut('B20', 19, vector(x, SIDE_ARM_BOTTOM, SIDE_MOUNT_Z), DOWN, X, subassembly),
      ...fasten(
        22,
        vector(x, SIDE_ARM_BOTTOM - BOX_WALL, SIDE_MOUNT_Z),
        DOWN,
        SIDE_MOUNT_BOLT,
        undefined,
        { enterFrom: INTO_BOX },
      ),
    ]),
  ]
}

function sidePostParts(): Part[] {
  const subassembly = { dockPage: 21, parkOffset: vector(0, 0, 220) }
  const plateCenter = POST_FOOT.x - leanOffset(140 - POST_FOOT.y)
  const inward = negate(Z)
  return [
    part('B2', 20, sidePost, onPost(POST_LENGTH / 2, 0), {
      rotation: LEANING_PROFILE,
      subassembly,
    }),
    part('B6', 20, sidePostEndCap, onPost(-2.5, 0), {
      approach: scale(LEAN_UP, -90),
      rotation: LEANING,
      subassembly,
      phase: Phase.EndCaps,
    }),
    part('B12', 20, sidePostBracket, vector(0, 0, SIDE_MOUNT_Z), {
      approach: scale(LEAN_UP, 90),
      subassembly,
      phase: Phase.Main,
    }),
    part('B11', 20, sidePlate, vector(plateCenter, 140, 295), {
      approach: vector(0, 0, -80),
      subassembly,
      phase: Phase.Main,
    }),
    ...[-20, 20].flatMap((forward) => {
      const along = (140 - POST_FOOT.y - forward * Math.sin(LEAN)) / Math.cos(LEAN)
      return [
        ...fasten(
          20,
          onPost(POST_LENGTH + BOX_WALL, forward),
          LEAN_UP,
          SIDE_MOUNT_BOLT,
          subassembly,
          { enterFrom: INTO_BOX },
        ),
        nut('B20', 20, onPost(along, forward, 300), inward, LEAN_UP, subassembly),
        ...fasten(20, onPost(along, forward, 290), inward, PLATE_BOLT, subassembly),
      ]
    }),
    ...[-60, 60].flatMap((offset) => [
      nut('B20', 21, vector(plateCenter + offset, 140, 290), Z, X),
      ...fasten(21, vector(plateCenter + offset, 140, 300), Z, RAIL_BOLT, subassembly),
    ]),
  ]
}

export const buildModel = (): Part[] => [
  ...frameParts(),
  ...rearBeamParts(),
  ...SIDES.flatMap((side) => SIDES.flatMap((toEnd) => footParts(side, toEnd))),
  ...SIDES.flatMap(seatRailParts),
  ...pedalDeckParts(),
  ...SIDES.flatMap(uprightParts),
  ...wheelDeckParts(),
  ...sideArmParts(),
  ...sidePostParts(),
]
