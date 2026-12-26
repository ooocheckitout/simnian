import { Matrix4 } from 'three'
import { drilledProfile, hexNut, profile, revolve, ring, tallBracket } from '../../scene/hardware'
import {
  X,
  Z,
  box,
  counterbore,
  countersink,
  cut,
  drill,
  extrudeAlong,
  hole,
  merge,
  negate,
  orient,
  plate,
  polygon,
  rectangle,
  vector,
  type Bore,
  type Face,
  type Point2,
} from '../../scene/primitives'

export const LEAN = Math.PI / 12
const leanOffset = (height: number) => height * Math.tan(LEAN)

const cutAtLean = new Matrix4().makeShear(0, 0, 0, Math.tan(LEAN), 0, 0)

export const LONG_RAIL_X = 715
export const SEAT_CROSS_BEAM_X = 440
export const SEAT_RAIL_X = 250

export const longRail = (side: Face) =>
  drilledProfile(160, 1350, true, side === 1 ? -1 : 1, [SEAT_CROSS_BEAM_X - LONG_RAIL_X])
export const crossBeam = profile(160, 500, true)
export const rearBeam = profile(160, 490, true)
export const upright = profile(120, 850, true).applyMatrix4(cutAtLean)
export const seatRail = drilledProfile(40, 500, false, 1, [
  20 - SEAT_RAIL_X,
  SEAT_CROSS_BEAM_X - SEAT_RAIL_X,
]).rotateZ(Math.PI / 2)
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

export const cornerBlock = tallBracket({
  height: 160,
  size: 45,
  wall: 6,
  middle: quarterDisc(45),
  bolts: [20, 25],
})

export const capWasher = ring(11, 4.3, 6)
export const footWasher = ring(15, 8.5, 3)
export const footNut = hexNut(13.5, 8, 13)

export const FOOT_PLATE_THICKNESS = 25
export const FOOT_REACH = 80
export const FOOT_BOLT_DEPTH = 12

export const footPlate = (toEnd: 1 | -1) =>
  orient(
    plate(
      cut(
        polygon([
          [-48, -18],
          [48, -18],
          [48, 14],
          [toEnd * 30 + 20, FOOT_REACH + 18],
          [toEnd * 30 - 20, FOOT_REACH + 18],
          [-48, 14],
        ]),
        [
          [toEnd * -20, 14],
          [toEnd * 26, 14],
          [toEnd * 26, 56],
        ],
      ),
      FOOT_PLATE_THICKNESS,
      [
        counterbore(-30, 0, 1, 7, FOOT_BOLT_DEPTH),
        counterbore(30, 0, 1, 7, FOOT_BOLT_DEPTH),
        hole(toEnd * 30, FOOT_REACH, 8.5),
      ],
    ),
    X,
    Z,
    vector(0, -FOOT_PLATE_THICKNESS / 2, 0),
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
export const DECK_PROFILE_BOLTS_X = [1140, 1180, 1250, 1370]
export const DECK_RAIL_BOLTS_X = [1104, 1310]

export const deckBracket = (outside: Face) =>
  plate(cut(polygon(deckBracketOutline), deckBracketWindow), 25, [
    ...DECK_PROFILE_BOLTS_X.map((x) => counterbore(x, 208, outside, 11.8, 10)),
    ...DECK_RAIL_BOLTS_X.map((x) => hole(x, 140)),
  ])

export const UPRIGHT_PLATE_BOLTS = [48, 118].flatMap((along) =>
  [-40, 40].map((forward) => ({ along, forward })),
)

export const uprightPlate = (inside: Face) =>
  plate(
    polygon([
      [-95 - leanOffset(-75), -75],
      [95 - leanOffset(-75), -75],
      [95 - leanOffset(75), 75],
      [-95 - leanOffset(75), 75],
    ]),
    10,
    [
      ...[-60, 60].flatMap((y) => [-80, 80].map((x) => hole(x - leanOffset(y), y))),
      // The centre of the plate is 80 mm above the foot of the upright.
      ...UPRIGHT_PLATE_BOLTS.map(({ along, forward }) =>
        countersink(
          forward * Math.cos(LEAN) - along * Math.sin(LEAN) + leanOffset(80),
          along * Math.cos(LEAN) + forward * Math.sin(LEAN) - 80,
          inside,
        ),
      ),
    ],
  )

const SIDE_PLATE_BOLT = 20 / Math.cos(LEAN)

export const sidePlate = plate(polygon(rectangle(-76, -15, 76, 15)), 10, [
  hole(-60, 0),
  hole(60, 0),
  countersink(-SIDE_PLATE_BOLT, 0, -1),
  countersink(SIDE_PLATE_BOLT, 0, -1),
])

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
    plate(polygon(rectangle(-55, -8, 55, 34)), 8, [hole(-40, 20), hole(40, 20)]).translate(
      0,
      0,
      side * 296,
    ),
    plate(polygon(rectangle(28, 8, 52, 32)), DECK_BOSS_DEPTH, [hole(40, 20)]).translate(
      0,
      0,
      side * (300 - DECK_BOSS_DEPTH / 2),
    ),
  ]),
])

export const BOX_WALL = 10

/**
 * A box open to both sides. The corners run counterclockwise,
 * and wall `i` goes from corner `i` to the next one, with its bolts measured from its start.
 */
function boxBracket(outer: Point2[], inner: Point2[], bolts: Partial<Record<number, number[]>>) {
  const walls = outer.map((from, i) => {
    const next = (i + 1) % outer.length
    const along = vector(outer[next]![0] - from[0], outer[next]![1] - from[1], 0)
    const length = along.length()
    along.normalize()
    const inset = (corner: Point2) =>
      (corner[0] - from[0]) * along.x + (corner[1] - from[1]) * along.y
    const bores: Bore[] = (bolts[i] ?? []).map((at) => hole(at, 0))
    const wall = plate(polygon(rectangle(0, -20, length, 20)), BOX_WALL, bores)
    const positions = wall.getAttribute('position')
    for (let point = 0; point < positions.count; point++) {
      if (positions.getZ(point) < 0) continue
      const x = positions.getX(point)
      if (x < 1e-3) positions.setX(point, inset(inner[i]!))
      else if (x > length - 1e-3) positions.setX(point, inset(inner[next]!))
    }
    wall.translate(0, 0, BOX_WALL / 2)
    return orient(wall, along, negate(Z), vector(from[0], from[1], 0))
  })
  const bracket = merge(walls)
  bracket.computeVertexNormals()
  return bracket
}

export const UPRIGHT_FOOT_X = 961
export const SIDE_ARM_BOTTOM = 480
export const SIDE_ARM_END = 684
export const ARM_BOLT_HEIGHTS = [500, 540]
export const UPRIGHT_BOLT_HEIGHTS = [510, 544]
export const POST_FOOT: Point2 = [300, 100]
export const POST_LENGTH = 320
export const POST_BOLTS_X = [188, 222]

/** The face of the leaning upright that looks at the seat. */
export const uprightFaceX = (y: number) => UPRIGHT_FOOT_X - leanOffset(y) - 60 / Math.cos(LEAN)

const arm = { bottom: SIDE_ARM_BOTTOM, top: SIDE_ARM_BOTTOM + 80 }
const innerFaceX = (y: number) => uprightFaceX(y) - BOX_WALL / Math.cos(LEAN)
export const sideArmBracket = boxBracket(
  [
    [SIDE_ARM_END, arm.bottom],
    [uprightFaceX(arm.bottom), arm.bottom],
    [uprightFaceX(arm.top), arm.top],
    [SIDE_ARM_END, arm.top],
  ],
  [
    [SIDE_ARM_END + BOX_WALL, arm.bottom + BOX_WALL],
    [innerFaceX(arm.bottom + BOX_WALL), arm.bottom + BOX_WALL],
    [innerFaceX(arm.top - BOX_WALL), arm.top - BOX_WALL],
    [SIDE_ARM_END + BOX_WALL, arm.top - BOX_WALL],
  ],
  {
    1: UPRIGHT_BOLT_HEIGHTS.map((y) => (y - arm.bottom) / Math.cos(LEAN)),
    3: ARM_BOLT_HEIGHTS.map((y) => arm.top - y),
  },
)

const onPost = (along: number, forward: number): Point2 => [
  POST_FOOT[0] - along * Math.sin(LEAN) + forward * Math.cos(LEAN),
  POST_FOOT[1] + along * Math.cos(LEAN) + forward * Math.sin(LEAN),
]
const onPostAt = (y: number, forward: number) =>
  onPost((y - POST_FOOT[1] - forward * Math.sin(LEAN)) / Math.cos(LEAN), forward)

const postCorner = onPostAt(SIDE_ARM_BOTTOM, 40)
export const sidePostBracket = boxBracket(
  [
    onPost(POST_LENGTH, -40),
    onPost(POST_LENGTH, 40),
    postCorner,
    onPostAt(SIDE_ARM_BOTTOM, -40),
  ],
  [
    onPost(POST_LENGTH + BOX_WALL, -40 + BOX_WALL),
    onPost(POST_LENGTH + BOX_WALL, 40 - BOX_WALL),
    onPostAt(SIDE_ARM_BOTTOM - BOX_WALL, 40 - BOX_WALL),
    onPostAt(SIDE_ARM_BOTTOM - BOX_WALL, -40 + BOX_WALL),
  ],
  { 0: [20, 60], 2: POST_BOLTS_X.map((x) => postCorner[0] - x) },
)
