import { Matrix4, Quaternion } from 'three'
import { Phase, type Part } from '../engine/guide'
import {
  capBolt,
  drilledProfile,
  flatBolt,
  hexNut,
  profile,
  revolve,
  ring,
  tallBracket,
  washer,
} from '../engine/hardware'
import {
  ALONG_X,
  fasten,
  inwardFrom,
  LYING_ACROSS,
  nut,
  outwardFrom,
  part,
  SIDES,
  STANDING,
  type Layer,
  type Side,
} from '../engine/parts'
import {
  box,
  counterbore,
  countersink,
  cut,
  drill,
  extrudeAlong,
  hole,
  merge,
  move,
  negate,
  orient,
  plate,
  polygon,
  rectangle,
  rotationFromAxes,
  scale,
  vector,
  X,
  Y,
  Z,
  type Bore,
  type Face,
  type Point2,
} from '../engine/primitives'

const LEAN = Math.PI / 12
const leanOffset = (height: number) => height * Math.tan(LEAN)

const cutAtLean = new Matrix4().makeShear(0, 0, 0, Math.tan(LEAN), 0, 0)

const LONG_RAIL_X = 715
const SEAT_CROSS_BEAM_X = 440
const SEAT_RAIL_X = 250

const longRail = (side: Face) =>
  drilledProfile(160, 1350, true, side === 1 ? -1 : 1, [SEAT_CROSS_BEAM_X - LONG_RAIL_X])
const crossBeam = profile(160, 500, true)
const rearBeam = profile(160, 490, true)
const upright = profile(120, 850, true).applyMatrix4(cutAtLean)
const seatRail = drilledProfile(40, 500, false, 1, [
  20 - SEAT_RAIL_X,
  SEAT_CROSS_BEAM_X - SEAT_RAIL_X,
]).rotateZ(Math.PI / 2)
const sideArm = profile(80, 650)
const sidePost = profile(80, 320)
const frontDeckProfile = profile(160, 450)
const rearDeckProfile = profile(80, 450)

const longRailEndCap = box(5, 160, 40)
const seatRailEndCap = box(5, 40, 40)
const sideArmEndCap = box(5, 80, 40)
const uprightEndCap = box(120 / Math.cos(LEAN), 5, 40)
const sidePostEndCap = box(80, 5, 40)

const quarterDisc = (radius: number) =>
  polygon([
    [0, 0],
    ...Array.from({ length: 13 }, (_, i): Point2 => {
      const angle = (i * Math.PI) / 24
      return [radius * Math.cos(angle), radius * Math.sin(angle)]
    }),
  ])

const cornerBlock = tallBracket({
  height: 160,
  size: 45,
  wall: 6,
  middle: quarterDisc(45),
  bolts: [20, 25],
})

const capWasher = ring(11, 4.3, 6)
const footWasher = ring(15, 8.5, 3)
const footNut = hexNut(13.5, 8, 13)

const FOOT_PLATE_THICKNESS = 25
const FOOT_REACH = 80
const FOOT_BOLT_DEPTH = 12

const footPlate = (toEnd: 1 | -1) =>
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

const foot = revolve([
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
const DECK_PROFILE_BOLTS_X = [1140, 1180, 1250, 1370]
const DECK_RAIL_BOLTS_X = [1104, 1310]

const deckBracket = (outside: Face) =>
  plate(cut(polygon(deckBracketOutline), deckBracketWindow), 25, [
    ...DECK_PROFILE_BOLTS_X.map((x) => counterbore(x, 208, outside, 11.8, 10)),
    ...DECK_RAIL_BOLTS_X.map((x) => hole(x, 140)),
  ])

const UPRIGHT_PLATE_BOLTS = [48, 118].flatMap((along) =>
  [-40, 40].map((forward) => ({ along, forward })),
)

const uprightPlate = (inside: Face) =>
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

const sidePlate = plate(polygon(rectangle(-76, -15, 76, 15)), 10, [
  hole(-60, 0),
  hole(60, 0),
  countersink(-SIDE_PLATE_BOLT, 0, -1),
  countersink(SIDE_PLATE_BOLT, 0, -1),
])

const DECK_BOSS_DEPTH = 34

const wheelDeck = merge([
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

const BOX_WALL = 10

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

const UPRIGHT_FOOT_X = 961
const SIDE_ARM_BOTTOM = 480
const SIDE_ARM_END = 684
const ARM_BOLT_HEIGHTS = [500, 540]
const UPRIGHT_BOLT_HEIGHTS = [510, 544]
const POST_BASE: Point2 = [300, 100]
const POST_LENGTH = 320
const POST_BOLTS_X = [188, 222]

/** The face of the leaning upright that looks at the seat. */
const uprightFaceX = (y: number) => UPRIGHT_FOOT_X - leanOffset(y) - 60 / Math.cos(LEAN)

const arm = { bottom: SIDE_ARM_BOTTOM, top: SIDE_ARM_BOTTOM + 80 }
const innerFaceX = (y: number) => uprightFaceX(y) - BOX_WALL / Math.cos(LEAN)
const sideArmBracket = boxBracket(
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

const postPoint = (along: number, forward: number): Point2 => [
  POST_BASE[0] - along * Math.sin(LEAN) + forward * Math.cos(LEAN),
  POST_BASE[1] + along * Math.cos(LEAN) + forward * Math.sin(LEAN),
]
const onPostAt = (y: number, forward: number) =>
  postPoint((y - POST_BASE[1] - forward * Math.sin(LEAN)) / Math.cos(LEAN), forward)

const postCorner = onPostAt(SIDE_ARM_BOTTOM, 40)
const sidePostBracket = boxBracket(
  [
    postPoint(POST_LENGTH, -40),
    postPoint(POST_LENGTH, 40),
    postCorner,
    onPostAt(SIDE_ARM_BOTTOM, -40),
  ],
  [
    postPoint(POST_LENGTH + BOX_WALL, -40 + BOX_WALL),
    postPoint(POST_LENGTH + BOX_WALL, 40 - BOX_WALL),
    onPostAt(SIDE_ARM_BOTTOM - BOX_WALL, 40 - BOX_WALL),
    onPostAt(SIDE_ARM_BOTTOM - BOX_WALL, -40 + BOX_WALL),
  ],
  { 0: [20, 60], 2: POST_BOLTS_X.map((x) => postCorner[0] - x) },
)

const RAIL_HEIGHT = 160
const SLOT_HEIGHTS = [20, 140]
const DOWN = negate(Y)
const SEATWARD = negate(X)

const LEANING = new Quaternion().setFromAxisAngle(Z, LEAN)
const LEANING_PROFILE = LEANING.clone().multiply(STANDING)
const LEAN_UP = Y.clone().applyQuaternion(LEANING)
const LEAN_FORWARD = X.clone().applyQuaternion(LEANING)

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
