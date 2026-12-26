import { profile, revolve } from '../../scene/hardware'
import {
  X,
  Z,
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
  vector,
  type Face,
  type Hole,
  type Point2,
} from '../../scene/primitives'

export const longRail = profile(160, 1370)
export const crossBeam = profile(160, 500)
export const upright = profile(120, 780)
export const sideArm = profile(80, 800)
export const sidePost = profile(40, 320)
export const seatRail = profile(40, 500)

export const railEndCap = box(3, 160, 40)
export const uprightEndCap = box(120, 3, 40)
export const seatRailEndCap = box(3, 40, 40)
export const postEndCap = box(40, 3, 40)

/** The bolts to the upright have their heads inside, the bolts to the rail outside. */
export const uprightPlate = (outside: Face) =>
  plate(polygon(rectangle(-100, -80, 100, 80)), 10, [
    ...[-40, 40].flatMap((x) =>
      [-40, 40].map((y) => countersink(x, y, outside === 1 ? -1 : 1)),
    ),
    ...[-82, 82].flatMap((x) => [-60, 60].map((y) => countersink(x, y, outside))),
  ])
export const postPlate = plate(polygon(rectangle(-60, -20, 60, 20)), 10, [
  countersink(0, 0, -1),
  countersink(-42, 0, 1),
  countersink(42, 0, 1),
])

export const foot = revolve([
  [0, -22],
  [20, -22],
  [22, -6],
  [10, -4],
  [4, 0],
  [4, 9],
  [0, 9],
])

export const SHIFTER_PLATE_Y = 440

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

export const shifterBracket = extrude(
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

export const shifterPlate = merge([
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

export const WHEEL_DECK_BOLTS = [
  { x: -40, y: -20 },
  { x: 40, y: -65 },
]

export const wheelDeck = merge([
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

export const TRAY_TILT = Math.atan2(78, 326)
export const TRAY_BOLTS = [45, 85, 180, 220, 260, 300]

/** A point on the middle line of the tilted tray. */
export const onTray = (forward: number): Point2 => [
  1012 + forward * Math.cos(TRAY_TILT) + 22 * Math.sin(TRAY_TILT),
  212 + forward * Math.sin(TRAY_TILT) - 22 * Math.cos(TRAY_TILT),
]

export const pedalBracket = (outside: Face) => plate(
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
    ...TRAY_BOLTS.map((forward) => countersink(...onTray(forward), outside)),
  ],
)

export const frontTrayProfile = profile(160, 484)
export const rearTrayProfile = profile(80, 484)
