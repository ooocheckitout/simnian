import { Quaternion } from 'three'
import { Phase, type Part } from '../engine/guide'
import { capBolt, flangeNut, flatBolt, profile, revolve } from '../engine/hardware'
import {
  ALONG_X,
  bracket,
  fasten,
  inwardFrom,
  LYING_ACROSS,
  nut,
  outwardFrom,
  part,
  SIDES,
  STANDING,
  type BracketKit,
  type Layer,
  type Side,
} from '../engine/parts'
import {
  box,
  countersink,
  cut,
  drill,
  extrude,
  hole,
  merge,
  negate,
  orient,
  plate,
  polygon,
  rectangle,
  rotationFromUp,
  scale,
  vector,
  X,
  Y,
  Z,
  type Face,
  type Hole,
  type Point2,
} from '../engine/primitives'

const longRail = profile(160, 1370)
const crossBeam = profile(160, 500)
const upright = profile(120, 780)
const sideArm = profile(80, 800)
const sidePost = profile(40, 320)
const seatRail = profile(40, 500)

const railEndCap = box(3, 160, 40)
const uprightEndCap = box(120, 3, 40)
const seatRailEndCap = box(3, 40, 40)
const postEndCap = box(40, 3, 40)

/** The bolts to the upright have their heads inside, the bolts to the rail outside. */
const uprightPlate = (outside: Face) =>
  plate(polygon(rectangle(-100, -80, 100, 80)), 10, [
    ...[-40, 40].flatMap((x) =>
      [-40, 40].map((y) => countersink(x, y, outside === 1 ? -1 : 1)),
    ),
    ...[-82, 82].flatMap((x) => [-60, 60].map((y) => countersink(x, y, outside))),
  ])
const postPlate = plate(polygon(rectangle(-60, -20, 60, 20)), 10, [
  countersink(0, 0, -1),
  countersink(-42, 0, 1),
  countersink(42, 0, 1),
])

const foot = revolve([
  [0, -22],
  [20, -22],
  [22, -6],
  [10, -4],
  [4, 0],
  [4, 9],
  [0, 9],
])

const SHIFTER_PLATE_Y = 440

const shifterBracketSlots: Point2[][] = [
  [
    [452, 402],
    [461, 402],
    [491, 330],
    [482, 330],
  ],
  [
    [532, 402],
    [541, 402],
    [571, 330],
    [562, 330],
  ],
]

const shifterBracket = extrude(
  shifterBracketSlots.reduce(
    cut,
    drill(
      polygon([
        [400, 440],
        [600, 440],
        [600, 318],
        [470, 318],
        [430, 405],
        [400, 405],
      ]),
      ...[415, 449, 483, 517, 551, 585].map((x): Hole => [x, 422, 3.3]),
    ),
  ),
  6,
)

const shifterSlots = [430, 480, 530].flatMap((x) =>
  [385, 430].map((z): Point2[] => rectangle(x, z, x + 30, z + 8)),
)

const shifterPlate = merge([
  extrude(shifterSlots.reduce(cut, polygon(rectangle(400, 346, 600, 496))), 5)
    .rotateX(Math.PI / 2)
    .translate(0, SHIFTER_PLATE_Y + 2.5, 0),
  plate(polygon(rectangle(400, SHIFTER_PLATE_Y - 32, 600, SHIFTER_PLATE_Y)), 5, [
    hole(415, 422, 3.3),
    hole(585, 422, 3.3),
  ]).translate(0, 0, 348.5),
])

const wheelBaseHoles = [-90, -55, -20, 20, 55, 90].flatMap((x) =>
  [15, 60, 105].map((y): Hole => [x, y, 4.5]),
)

const WHEEL_DECK_BOLTS = [
  { x: -40, y: -20 },
  { x: 40, y: -65 },
]

const wheelDeck = merge([
  orient(
    extrude(drill(
      polygon([
        [-300, -30],
        [300, -30],
        [300, 40],
        [110, 130],
        [-110, 130],
        [-300, 40],
      ]),
      ...wheelBaseHoles,
    ), 6),
    Z,
    negate(X),
    vector(-3, 0, 0),
  ),
  ...[1, -1].map((side) =>
    plate(
      polygon([
        [-60, -75],
        [40, -90],
        [60, -70],
        [60, 6],
        [-60, 6],
      ]),
      6,
      WHEEL_DECK_BOLTS.map(({ x, y }) => hole(x, y)),
    ).translate(0, 0, side * 297),
  ),
])

const TRAY_TILT = Math.atan2(78, 326)
const TRAY_BOLTS = [45, 85, 180, 220, 260, 300]

/** A point on the middle line of the tilted tray. */
const trayPoint = (forward: number): Point2 => [
  1012 + forward * Math.cos(TRAY_TILT) + 22 * Math.sin(TRAY_TILT),
  212 + forward * Math.sin(TRAY_TILT) - 22 * Math.cos(TRAY_TILT),
]

const pedalBracket = (outside: Face) => plate(
  polygon([
    [1012, 212],
    [1338, 290],
    [1350, 246],
    [1268, 186],
    [1232, 34],
    [1218, 20],
    [1118, 12],
    [1098, 30],
    [1102, 150],
    [1022, 172],
  ]),
  8,
  [
    ...[1135, 1210].flatMap((x) => [60, 140].map((y) => hole(x, y))),
    ...TRAY_BOLTS.map((forward) => countersink(...trayPoint(forward), outside)),
  ],
)

const frontTrayProfile = profile(160, 484)
const rearTrayProfile = profile(80, 484)

const NUT = 'T-Nut'
const BOLT: Layer[] = [['8 X 16', capBolt(16)]]
const LONG_BOLT: Layer[] = [['8 X 20', capBolt(20)]]
const COUNTERSUNK: Layer[] = [['Countersunk', flatBolt(16)]]
const SMALL_BOLT: Layer[] = [['6 X 16', capBolt(16).scale(0.75, 1, 0.75)]]
const smallNut = flangeNut.clone().scale(0.75, 0.75, 0.75)
const BRACKET_KIT: BracketKit = { bracket: 'Bracket', nut: NUT, layers: BOLT }

const DOWN = negate(Y)
const SEATWARD = negate(X)
const RAIL_LENGTH = 1370
const CROSS_BEAM_X = 480
const UPRIGHT_X = 980
const POST_X = 100
const SIDE_MOUNT_Z = 320
const ARM_Y = 360

function frameParts(): Part[] {
  return [
    part('2', 5, crossBeam, vector(20, 80, 0)),
    part('2', 5, crossBeam, vector(CROSS_BEAM_X, 80, 0)),
    ...SIDES.flatMap((side) => [
      part('1', 5, longRail, vector(RAIL_LENGTH / 2, 80, side * 270), { rotation: ALONG_X }),
      ...[
        { x: 40, facing: X },
        { x: CROSS_BEAM_X - 20, facing: SEATWARD },
      ].flatMap(({ x, facing }) =>
        [20, 140].flatMap((y) =>
          bracket(BRACKET_KIT, {
            corner: vector(x, y, side * 250),
            firstNormal: facing,
            secondNormal: inwardFrom(side),
            page: 5,
            dockPage: 5,
          }),
        ),
      ),
      part('13', 8.3, railEndCap, vector(-1.5, 80, side * 270), {
        approach: vector(-90, 0, 0),
        phase: Phase.EndCaps,
      }),
      part('13', 8.3, railEndCap, vector(RAIL_LENGTH + 1.5, 80, side * 270), {
        approach: vector(90, 0, 0),
        phase: Phase.EndCaps,
      }),
      ...[60, 700, 1310].flatMap((x) => [
        nut(NUT, 8.3, vector(x, 0, side * 270), DOWN, X),
        part('14', 8.3, foot, vector(x, 0, side * 270), {
          approach: vector(0, -100, 0),
          phase: Phase.Main,
        }),
      ]),
    ]),
  ]
}

function seatRailParts(side: Side): Part[] {
  const z = side * 200
  const subassembly = { dockPage: 6.2, parkOffset: vector(0, 200, 0) }
  return [
    part('6', 6.1, seatRail, vector(250, 180, z), { rotation: ALONG_X, subassembly }),
    ...[20, CROSS_BEAM_X].flatMap((x) =>
      bracket(BRACKET_KIT, {
        corner: vector(x, 160, side * 180),
        firstNormal: inwardFrom(side),
        secondNormal: Y,
        page: 6.1,
        dockPage: 6.2,
        subassembly,
        firstSlot: X,
      }),
    ),
    part('11', 8.3, seatRailEndCap, vector(-1.5, 180, z), {
      approach: vector(-90, 0, 0),
      phase: Phase.EndCaps,
    }),
    part('11', 8.3, seatRailEndCap, vector(501.5, 180, z), {
      approach: vector(90, 0, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function uprightParts(side: Side): Part[] {
  const outward = outwardFrom(side)
  const inward = inwardFrom(side)
  const z = side * SIDE_MOUNT_Z
  const subassembly = { dockPage: 7.2, parkOffset: scale(outward, 240) }
  return [
    part('3', 7.1, upright, vector(UPRIGHT_X, 390, z), { rotation: STANDING, subassembly }),
    part('7', 7.1, uprightPlate(side), vector(UPRIGHT_X, 80, side * 295), {
      approach: scale(inward, 90),
      subassembly,
      phase: Phase.Main,
    }),
    ...[40, 120].flatMap((y) =>
      [-40, 40].flatMap((offset) => [
        nut(NUT, 7.1, vector(UPRIGHT_X + offset, y, side * 300), inward, Y, subassembly),
        ...fasten(
          7.1,
          vector(UPRIGHT_X + offset, y, side * 290),
          inward,
          COUNTERSUNK,
          subassembly,
        ),
      ]),
    ),
    ...[20, 140].flatMap((y) =>
      [-82, 82].flatMap((offset) => [
        nut(NUT, 7.2, vector(UPRIGHT_X + offset, y, side * 290), outward, X),
        ...fasten(7.2, vector(UPRIGHT_X + offset, y, side * 300), outward, COUNTERSUNK, subassembly),
      ]),
    ),
    part('12', 8.3, uprightEndCap, vector(UPRIGHT_X, 781.5, z), {
      approach: vector(0, 90, 0),
      phase: Phase.EndCaps,
    }),
    part('12', 8.3, uprightEndCap, vector(UPRIGHT_X, -1.5, z), {
      approach: vector(0, -90, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function sideSupportParts(): Part[] {
  const subassembly = { dockPage: 8.1, parkOffset: vector(0, 0, 240) }
  const postFront = POST_X + 20
  const uprightRear = UPRIGHT_X - 60
  const inward = negate(Z)
  return [
    part('4', 7.3, sideArm, vector((postFront + uprightRear) / 2, ARM_Y, SIDE_MOUNT_Z), {
      rotation: ALONG_X,
      subassembly,
    }),
    part('5', 7.3, sidePost, vector(POST_X, 280, SIDE_MOUNT_Z), {
      rotation: STANDING,
      subassembly,
    }),
    ...[Y, DOWN].flatMap((facing) => {
      const face = ARM_Y + facing.y * 40
      return [
        ...bracket(BRACKET_KIT, {
          corner: vector(postFront, face, SIDE_MOUNT_Z),
          firstNormal: facing,
          secondNormal: X,
          page: 7.3,
          dockPage: 7.3,
          subassembly,
        }).map((piece) => ({ ...piece, subassembly })),
        ...bracket(BRACKET_KIT, {
          corner: vector(uprightRear, face, SIDE_MOUNT_Z),
          firstNormal: facing,
          secondNormal: SEATWARD,
          page: 7.3,
          dockPage: 8.1,
          subassembly,
        }),
      ]
    }),
    part('8', 7.3, postPlate, vector(POST_X, 140, 295), {
      approach: vector(0, 0, -80),
      subassembly,
      phase: Phase.Main,
    }),
    nut(NUT, 7.3, vector(POST_X, 140, 300), inward, Y, subassembly),
    ...fasten(7.3, vector(POST_X, 140, 290), inward, COUNTERSUNK, subassembly),
    part('10', 7.3, shifterBracket, vector(0, 0, 343), {
      approach: vector(0, 0, 80),
      subassembly,
      phase: Phase.Main,
    }),
    ...[
      { x: 465.7, y: ARM_Y + 20 },
      { x: 562.3, y: ARM_Y - 20 },
    ].flatMap(({ x, y }) => [
      nut(NUT, 7.3, vector(x, y, 340), Z, X, subassembly),
      ...fasten(7.3, vector(x, y, 346), Z, LONG_BOLT, subassembly),
    ]),
    ...[-42, 42].flatMap((offset) => [
      nut(NUT, 8.1, vector(POST_X + offset, 140, 290), Z, X),
      ...fasten(8.1, vector(POST_X + offset, 140, 300), Z, COUNTERSUNK, subassembly),
    ]),
    part('9', 8.2, shifterPlate, vector(0, 0, 0), {
      approach: vector(0, 70, 60),
      phase: Phase.Main,
    }),
    ...[415, 585].flatMap((x) => [
      ...fasten(8.2, vector(x, 422, 351), Z, SMALL_BOLT),
      part('6M nut', 8.2, smallNut, vector(x, 422, 340), {
        approach: vector(0, 0, -70),
        rotation: rotationFromUp(inward),
        phase: Phase.LockNuts,
      }),
    ]),
    part('11', 8.3, postEndCap, vector(POST_X, 441.5, SIDE_MOUNT_Z), {
      approach: vector(0, 80, 0),
      phase: Phase.EndCaps,
    }),
    part('11', 8.3, postEndCap, vector(POST_X, 118.5, SIDE_MOUNT_Z), {
      approach: vector(0, -60, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function wheelDeckParts(): Part[] {
  const height = 720
  return [
    part('Wheel deck', 9, wheelDeck, vector(UPRIGHT_X, height, 0), {
      approach: vector(0, 260, 0),
      phase: Phase.Main,
    }),
    ...SIDES.flatMap((side) =>
      WHEEL_DECK_BOLTS.flatMap(({ x, y }) => [
        nut(NUT, 9, vector(UPRIGHT_X + x, height + y, side * 300), inwardFrom(side), Y),
        ...fasten(9, vector(UPRIGHT_X + x, height + y, side * 294), inwardFrom(side), BOLT),
      ]),
    ),
  ]
}

const TILTED = new Quaternion().setFromAxisAngle(Z, TRAY_TILT)

const onTray = (forward: number, z: number) => vector(...trayPoint(forward), z)

function pedalTrayParts(): Part[] {
  const lying = {
    approach: vector(0, 200, 0),
    rotation: TILTED.clone().multiply(LYING_ACROSS),
    phase: Phase.Main,
  }
  return [
    part('Tray profile', 10.2, rearTrayProfile, onTray(65, 0), lying),
    part('Tray profile', 10.2, frontTrayProfile, onTray(240, 0), lying),
    ...SIDES.flatMap((side) => {
      const inward = inwardFrom(side)
      return [
        part('Side bracket', 10.1, pedalBracket(side), vector(0, 0, side * 246), {
          approach: scale(inward, 70),
          phase: Phase.Main,
        }),
        ...[1135, 1210].flatMap((x) =>
          [60, 140].flatMap((y) => [
            nut(NUT, 10.1, vector(x, y, side * 250), inward, X),
            ...fasten(10.1, vector(x, y, side * 242), inward, BOLT),
          ]),
        ),
        ...TRAY_BOLTS.flatMap((forward) =>
          fasten(10.2, onTray(forward, side * 250), outwardFrom(side), COUNTERSUNK),
        ),
      ]
    }),
  ]
}

export const buildModel = (): Part[] => [
  ...frameParts(),
  ...SIDES.flatMap(seatRailParts),
  ...SIDES.flatMap(uprightParts),
  ...sideSupportParts(),
  ...wheelDeckParts(),
  ...pedalTrayParts(),
]
