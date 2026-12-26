import { Matrix4 } from 'three'
import { hexNut, profile, revolve, ring, tallBracket } from '../../scene/hardware'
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
  type Point2,
} from '../../scene/primitives'

export const LEAN = Math.PI / 12
const leanOffset = (height: number) => height * Math.tan(LEAN)

const cutAtLean = new Matrix4().makeShear(0, 0, 0, Math.tan(LEAN), 0, 0)

export const longRail = profile(160, 1350, true)
export const crossBeam = profile(160, 500, true)
export const rearBeam = profile(160, 490, true)
export const upright = profile(120, 850, true).applyMatrix4(cutAtLean)
export const seatRail = profile(40, 500)
export const sideArm = profile(80, 650)
export const sidePost = profile(80, 320)
export const frontDeckProfile = profile(160, 450)
export const rearDeckProfile = profile(80, 450)

export const longRailEndCap = box(5, 160, 40)
export const seatRailEndCap = box(5, 40, 40)
export const sideArmEndCap = box(5, 80, 40)
export const uprightEndCap = box(120 / Math.cos(LEAN), 5, 40)
export const sidePostEndCap = box(80, 5, 40)

const quarterDisc = (radius: number) =>
  polygon([
    [0, 0],
    ...Array.from({ length: 13 }, (_, i): Point2 => {
      const angle = (i * Math.PI) / 24
      return [radius * Math.cos(angle), radius * Math.sin(angle)]
    }),
  ])

export const cornerBlock = tallBracket(160, 45, 6, quarterDisc(45))

export const capWasher = ring(11, 4.3, 6)
export const footWasher = ring(15, 8.5, 3)
export const footNut = hexNut(13.5, 8, 13)

export const FOOT_PLATE_THICKNESS = 25
export const FOOT_REACH = 80

export const footPlate = (toEnd: 1 | -1) =>
  extrudeAlong(
    cut(
      drill(
        polygon([
          [-48, -18],
          [48, -18],
          [48, 14],
          [toEnd * 30 + 20, FOOT_REACH + 18],
          [toEnd * 30 - 20, FOOT_REACH + 18],
          [-48, 14],
        ]),
        [-30, 0, 5],
        [30, 0, 5],
        [toEnd * 30, FOOT_REACH, 8.5],
      ),
      [
        [toEnd * -20, 14],
        [toEnd * 26, 14],
        [toEnd * 26, 56],
      ],
    ),
    FOOT_PLATE_THICKNESS,
    X,
    Z,
  )

export const foot = revolve([
  [0, -130],
  [35, -130],
  [35, -124],
  [12, -112],
  [12, -100],
  [8, -98],
  [8, 30],
  [0, 30],
])

const deckBracketOutline: Point2[] = [
  [1098, 228],
  [1082, 112],
  [1112, 62],
  [1265, 18],
  [1302, 42],
  [1342, 182],
  [1402, 188],
  [1402, 228],
]
const deckBracketWindow: Point2[] = [
  [1130, 172],
  [1300, 172],
  [1268, 56],
  [1132, 90],
  [1118, 118],
]
export const deckBracket = extrude(
  cut(polygon(deckBracketOutline), deckBracketWindow),
  25,
)

export const uprightPlate = extrude(
  drill(
    polygon([
      [-95 - leanOffset(-75), -75],
      [95 - leanOffset(-75), -75],
      [95 - leanOffset(75), 75],
      [-95 - leanOffset(75), 75],
    ]),
    [80 - leanOffset(60), 60, 4.5],
    [-80 - leanOffset(60), 60, 4.5],
    [80 - leanOffset(-60), -60, 4.5],
    [-80 - leanOffset(-60), -60, 4.5],
  ),
  10,
)

export const sidePlate = extrude(
  drill(polygon(rectangle(-76, -15, 76, 15)), [-60, 0, 4.5], [60, 0, 4.5]),
  10,
)

const DECK_BOSS_DEPTH = 34

export const wheelDeck = merge([
  extrudeAlong(
    drill(
      polygon([
        [-300, -45],
        [300, -45],
        [300, 40],
        [180, 200],
        [-180, 200],
        [-300, 40],
      ]),
      ...[-90, -45, 45, 90].flatMap((x) =>
        [20, 65, 110, 155].map((y): [number, number, number] => [x, y, 4.5]),
      ),
    ),
    8,
    Z,
    negate(X),
  ),
  ...[1, -1].flatMap((side) => [
    box(110, 42, 8).translate(0, 13, side * 296),
    box(24, 24, DECK_BOSS_DEPTH).translate(40, 20, side * (300 - DECK_BOSS_DEPTH / 2)),
  ]),
])

export const sideArmBracket = extrude(
  cut(
    polygon([
      [702, 470],
      [773, 470],
      [751.5, 550],
      [702, 550],
    ]),
    [
      [710, 478],
      [762.5, 478],
      [745.4, 542],
      [710, 542],
    ],
  ),
  40,
)

export const sidePostBracket = extrude(
  cut(
    polygon([
      [178.6, 398.7],
      [255.9, 419.4],
      [242.3, 470],
      [159.5, 470],
    ]),
    [
      [186.2, 409],
      [246, 425],
      [236, 462],
      [170, 462],
    ],
  ),
  40,
)
