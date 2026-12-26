import { profile, revolve } from '../../scene/hardware'
import {
  X,
  Z,
  box,
  cut,
  drill,
  extrude,
  extrudeAlong,
  merge,
  negate,
  polygon,
  rectangle,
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

export const uprightPlate = extrude(polygon(rectangle(-100, -80, 100, 80)), 10)
export const postPlate = extrude(polygon(rectangle(-60, -20, 60, 20)), 10)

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
  box(200, 32, 5).translate(500, SHIFTER_PLATE_Y - 16, 348.5),
])

const wheelBaseHoles = [-90, -55, -20, 20, 55, 90].flatMap((x) =>
  [15, 60, 105].map((y): Hole => [x, y, 4.5]),
)

export const wheelDeck = merge([
  extrudeAlong(
    drill(
      polygon([
        [-300, -30],
        [300, -30],
        [300, 40],
        [110, 130],
        [-110, 130],
        [-300, 40],
      ]),
      ...wheelBaseHoles,
    ),
    6,
    Z,
    negate(X),
  ),
  ...[1, -1].map((side) =>
    extrude(
      polygon([
        [-60, -75],
        [40, -90],
        [60, -70],
        [60, 6],
        [-60, 6],
      ]),
      6,
    ).translate(0, 0, side * 297),
  ),
])

export const pedalBracket = extrude(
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
)

export const frontTrayProfile = profile(160, 484)
export const rearTrayProfile = profile(80, 484)
