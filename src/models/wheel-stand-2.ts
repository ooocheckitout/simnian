import { Quaternion, type BufferGeometry } from 'three'
import { Phase, type Part, type Subassembly } from '../engine/guide'
import { capBolt, flangeNut, hexNut, washer } from '../engine/hardware'
import {
  fasten,
  inwardFrom,
  outwardFrom,
  part,
  SIDES,
  type Layer,
  type Side,
} from '../engine/parts'
import {
  box,
  cut,
  cylinder,
  drill,
  extrude,
  extrudeAlong,
  hole,
  merge,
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
  type Hole,
  type Point2,
} from '../engine/primitives'

// Scaled from the side view on page 14 and the front view on page 10, where the stand is
// 925 mm long, 785 mm high and 575 mm wide. Most side outlines are in Model coordinates.

const POST_Z = 266.5
const TUBE = 42
const POST = 36

const LEAN = Math.atan2(0.6077, 0.7959)
const UP_POST = vector(-Math.sin(LEAN), Math.cos(LEAN), 0)
const SEATWARD_OF_POST = vector(-Math.cos(LEAN), -Math.sin(LEAN), 0)

/** A point beside the tilted post: up from the top of the lower tube, and towards the seat. */
const onPost = (up: number, seatward: number): Point2 => [
  476 + up * UP_POST.x + seatward * SEATWARD_OF_POST.x,
  520.5 + up * UP_POST.y + seatward * SEATWARD_OF_POST.y,
]

const arc = ([x, y]: Point2, radius: number, from: number, to: number, count = 12): Point2[] =>
  Array.from({ length: count + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / count) * Math.PI) / 180
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)]
  })

const curvedSlot = (center: Point2, radius: number, from: number, to: number): Point2[] => [
  ...arc(center, radius - 4.5, from, to),
  ...arc(center, radius + 4.5, to, from),
]

/** A slot between two points. */
function slot([x0, y0]: Point2, [x1, y1]: Point2, radius = 4.5): Point2[] {
  const angle = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI
  return [
    ...arc([x1, y1], radius, angle - 90, angle + 90, 6),
    ...arc([x0, y0], radius, angle + 90, angle + 270, 6),
  ]
}

const mirrored = (at: (z: number) => BufferGeometry[], z: number) =>
  [-z, z].flatMap(at)

// Frame

const PIVOT: Point2 = [549, 381]
const PIVOT_KNOB: Point2 = [516, 386]
const PEDAL_HINGE: Point2 = [305, 49]
const KNOB_SEAT: Point2 = [845, 38]

const tubeOnPost = (from: number, to: number, size: number) =>
  polygon([
    onPost(from, -size / 2),
    onPost(to, -size / 2),
    onPost(to, size / 2),
    onPost(from, size / 2),
  ])

const gusset = drill(
  cut(
    polygon([
      onPost(-93, 8),
      ...arc([0, 0], 64, 0, 180, 18).map(([x, y]) => onPost(-157 + x, 14 + y)),
      onPost(-221, 8),
    ]),
    curvedSlot(PIVOT, Math.hypot(33, 5), 171, 260),
  ),
  [...PIVOT, 4.5],
)

const uprights = merge([
  box(52, 25, 575).translate(845, 22.5, 0),
  ...mirrored(
    (z) => [
      extrude(tubeOnPost(-610, 0, TUBE), TUBE).translate(0, 0, z),
      ...[-1, 1].map((side) =>
        extrude(gusset, 3).translate(0, 0, z + side * (TUBE / 2 + 1.5)),
      ),
    ],
    POST_Z,
  ),
])

const POST_FOOT = -120
const POST_HEAD = 308
/** Bolts of the wheel plate. The first is the tilting point. */
const WHEEL_PLATE_BOLTS: Point2[] = [
  [300.7, 763],
  [275, 736],
]
const heightHoles = Array.from({ length: 15 }, (_, i): Hole => [-90 + 24.5 * i, 0, 4.5])

const posts = merge(
  mirrored(
    (z) => [
      extrude(tubeOnPost(POST_FOOT, 278, POST - 4), POST - 6).translate(0, 0, z),
      ...[-1, 1].map((side) =>
        extrude(tubeOnPost(POST_FOOT, 278, POST), 3).translate(0, 0, z + side * (POST / 2 - 1.5)),
      ),
      orient(
        extrude(drill(polygon(rectangle(POST_FOOT, -15, 278, 15)), ...heightHoles), 2),
        UP_POST,
        Z,
        vector(...onPost(0, POST / 2 - 1), z),
      ),
      extrude(
        drill(
          polygon([
            onPost(278, -POST / 2),
            onPost(POST_HEAD, -POST / 2),
            onPost(POST_HEAD, 45),
            onPost(280, 45),
            onPost(278, POST / 2),
          ]),
          ...WHEEL_PLATE_BOLTS.map(([x, y]): Hole => [x, y, 4.3]),
        ),
        POST,
      ).translate(0, 0, z),
    ],
    POST_Z,
  ),
)

const FOLDING_TAB: Point2 = [496, 267]

const rearLegs = merge([
  box(52, 25, 575).translate(255, 22.5, 0),
  ...mirrored(
    (z) => [
      extrude(
        polygon([
          [495, 385],
          [522, 362],
          [276, 35],
          [231, 35],
        ]),
        TUBE,
      ).translate(0, 0, z),
      extrude(
        drill(
          polygon([
            [494, 384],
            [510, 398],
            [546, 389],
            [556, 377],
            [556, 372],
            [521, 361],
          ]),
          [...PIVOT, 4.5],
        ),
        POST,
      ).translate(0, 0, z),
    ],
    POST_Z,
  ),
  extrude(
    drill(
      polygon([
        [462, 318],
        ...arc(FOLDING_TAB, 19, 50, -130),
        [430, 276],
      ]),
      [...FOLDING_TAB, 4.5],
    ),
    3,
  ).translate(0, 0, -POST_Z + TUBE / 2 + 1.5),
  // The pedal frame turns between these ears.
  ...[-209, -163, 163, 209].map((z) =>
    extrude(
      drill(
        polygon([
          [276, 35],
          [276, 60],
          [318, 60],
          [318, 38],
          [292, 35],
        ]),
        [...PEDAL_HINGE, 4.5],
      ),
      3,
    ).translate(0, 0, z),
  ),
])

const PEDAL_RAIL_Z = 186

const pedalFrame = merge([
  ...mirrored(
    (z) => [
      extrude(
        drill(polygon(rectangle(294, 36, 822, 60)), [...PEDAL_HINGE, 4.5]),
        TUBE,
      ).translate(0, 0, z),
      box(44, 22, 140).translate(844, 47, Math.sign(z) * 137),
    ],
    PEDAL_RAIL_Z,
  ),
  box(29, 20, 430).translate(605, 25, 0),
  // The low middle of the front bar, with a grip.
  orient(
    extrude(
      drill(
        cut(polygon([[822, -70], [866, -70], [866, 70], [822, 70], [790, 45], [775, 25], [775, -25], [790, -45]]), [
          [818, -42],
          [818, 42],
          [800, 34],
          [790, 20],
          [790, -20],
          [800, -34],
        ]),
        [KNOB_SEAT[0], 0, 4.5],
      ),
      3,
    ),
    X,
    Z,
    vector(0, 36.5, 0),
  ),
])

// Pedals

const PEDAL_TILT = Math.atan2(42, 322)
const PEDAL_REAR_BOLT: Point2 = [507, 81.5]
const PEDAL_FRONT_BOLT: Point2 = [701, 108]
const PEDAL_KNOBS: Point2[] = [
  [650.5, 49],
  [560.6, 49],
]
const PEDAL_BRACKET_Z = 209

const slotRows = [388, 362, 290, 264, 192, 166, 86, 60, 32, 4]

/** Around its rear bolt, before it tilts. */
const pedalPlate = merge([
  orient(
    extrude(
      slotRows
        .flatMap((x) => [-125, 0, 125].map((z) => slot([x, z - 43], [x, z + 43], 3.5)))
        .reduce(
          cut,
          polygon([
            [-37, -202],
            ...arc([366, -147], 55, -90, 0, 6),
            ...arc([366, 147], 55, 0, 90, 6),
            [-37, 202],
          ]),
        ),
      3,
    ),
    X,
    Z,
    vector(0, 16.5, 0),
  ),
  box(3, 14, 404).translate(-37, 22, 0),
  box(3, 12, 280).translate(420, 11, 0),
  ...mirrored(
    (z) => [
      extrude(
        drill(
          polygon([
            [-30, 15],
            [-30, -9],
            [340, -9],
            [364, 2],
            [364, 15],
          ]),
          [0, 0, 4.3],
          [Math.hypot(194, 26.5), 1.2, 4.3],
        ),
        3,
      ).translate(0, 0, z),
    ],
    205.2,
  ),
])

/** Around z = 0, with its feet pointing inwards. */
const pedalBracket = (side: 1 | -1) => merge([
  extrude(
    drill(
      [slot([680, 49], [545, 49]), slot([691, 138], [701, 82])].reduce(
        cut,
        polygon([
          [736, 60],
          [724, 148],
          [716, 157],
          [706, 161],
          [690, 159],
          [682, 150],
          [669, 108],
          [531, 87],
          [519, 98],
          [500, 95],
          [486, 84],
          [486, 60],
          [531, 60],
          [531, 44],
          [540, 35],
          [686, 35],
          [692, 44],
          [692, 60],
        ]),
      ),
      [...PEDAL_REAR_BOLT, 4.5],
    ),
    4,
  ),
  box(44, 3, 40).translate(714, 61.5, -side * 22),
  box(45, 3, 40).translate(508.5, 61.5, -side * 22),
])

// Wheel plate

const patternHoles: Hole[] = [
  [35.5, 39.2],
  [101.5, 39.2],
  [60, 18],
  [22, 70],
  [22, 110],
  [75, 76],
  [75, 120],
  [128, 20],
  [20, 215],
  [20, 245],
  [50, 230],
  [80, 215],
  [80, 245],
].flatMap(([x, z]): Hole[] => [-1, 1].map((side): Hole => [208 + x!, side * z!, 3.3]))

const wheelPlateOutline: Point2[] = [
  [208, -287.5],
  [330, -287.5],
  [361, -130],
  [361, 130],
  [330, 287.5],
  [208, 287.5],
]

/** The strip that hangs from an edge of the wheel plate. */
function skirt([x0, z0]: Point2, [x1, z1]: Point2) {
  const length = Math.hypot(x1 - x0, z1 - z0)
  return box(3, 18, length)
    .rotateY(Math.atan2(x1 - x0, z1 - z0))
    .translate((x0 + x1) / 2, 773, (z0 + z1) / 2)
}

const wheelPlate = merge([
  orient(
    extrude(drill(polygon(wheelPlateOutline), ...patternHoles), 4),
    X,
    Z,
    vector(0, 780, 0),
  ),
  skirt([330, -286], [359, -130]),
  skirt([359, -130], [359, 130]),
  skirt([359, 130], [330, 286]),
  skirt([209.5, -286], [209.5, 286]),
  ...mirrored(
    (z) => [
      extrude(
        drill(
          cut(
            polygon([
              [330, 779],
              [310, 712],
              [300, 706],
              [280, 710],
              [262, 726],
              [250, 748],
              [244, 779],
            ]),
            curvedSlot(WHEEL_PLATE_BOLTS[0]!, 37.3, 182, 262),
          ),
          [...WHEEL_PLATE_BOLTS[0]!, 4.5],
        ),
        3,
      ).translate(0, 0, z),
    ],
    286,
  ),
])

// Shifter, on the left like in the manual

const SHIFTER_BOLTS_UP = [88, 201.5]
const ARM_BOLTS = [326, 236]
const ARM_Y = 607
const ARM_WALL = 17

const shifterMount = merge([
  ...[-1, 1].map((side) =>
    extrude(
      polygon([
        onPost(98, 21),
        onPost(98, 5),
        onPost(106, -10),
        onPost(118, -16),
        onPost(172, -16),
        onPost(184, -10),
        onPost(192, 5),
        onPost(192, 21),
      ]),
      3,
    ).translate(0, 0, -POST_Z + side * (POST / 2 + 1.5)),
  ),
  orient(
    plate(
      polygon(rectangle(76, -18, 214, 18)),
      3,
      SHIFTER_BOLTS_UP.map((up) => hole(up, 0)),
    ),
    UP_POST,
    Z,
    vector(...onPost(0, POST / 2 + 1.5), -POST_Z),
  ),
  ...[-1, 1].map((side) =>
    extrude(
      drill(
        polygon([[399, 590], [373, 624], [214, 624], [214, 590]]),
        ...ARM_BOLTS.map((x): Hole => [x, ARM_Y, 4.5]),
      ),
      2,
    ).translate(0, 0, -POST_Z + side * (ARM_WALL - 1)),
  ),
  extrude(polygon([[374, 622], [373, 624], [214, 624], [214, 622]]), 30).translate(0, 0, -POST_Z),
  extrude(polygon([[399, 590], [397, 592], [214, 592], [214, 590]]), 30).translate(0, 0, -POST_Z),
  extrude(
    polygon([[346, 655], [344, 659], [258, 626], [258, 623], [264, 623]]),
    26,
  ).translate(0, 0, -POST_Z),
])

const BAR_FROM = -POST_Z + 18
const BAR_TO = -492
const BAR_LENGTH = BAR_FROM - BAR_TO
const SHIFTER_PLATE_BOLTS_Z = [-302, -406]

const shifterArm = merge([
  extrude(
    drill(
      polygon(rectangle(206, 593, 348, 621)),
      ...ARM_BOLTS.map((x): Hole => [x, ARM_Y, 4.3]),
    ),
    28,
  ).translate(0, 0, -POST_Z),
  orient(
    extrude(
      SHIFTER_PLATE_BOLTS_Z.map((z) => slot([z - 32, ARM_Y], [z + 14, ARM_Y])).reduce(
        cut,
        polygon(rectangle(BAR_FROM - BAR_LENGTH, 588, BAR_FROM, 624)),
      ),
      36,
    ),
    Z,
    Y,
    vector(189, 0, 0),
  ),
])

const SHIFTER_PLATE_Z = -354
const SHIFTER_PLATE_WIDTH = 140
const HANDBRAKE_BOLTS_X = [151.4, 72]
const HANDBRAKE_BOLT_Y = 610

const shifterPlateHoles = [-1, 1].flatMap((x) =>
  [-1, 1].flatMap((z): Hole[] => [
    [115 + x * 38, SHIFTER_PLATE_Z + z * 25, 3.5],
    [115 + x * 26, SHIFTER_PLATE_Z + z * 38, 3.5],
    [115 + x * 24, SHIFTER_PLATE_Z + z * 20, 3.5],
    [115 + x * 46, SHIFTER_PLATE_Z + z * 48, 3.5],
  ]),
)

const upright = (depth: number, at: number, height: [number, number], [from, to]: Point2, bolts: number[]) =>
  orient(
    extrude(
      drill(
        polygon(rectangle(from, height[0], to, height[1])),
        ...bolts.map((z): Hole => [z, ARM_Y, 4.5]),
      ),
      depth,
    ),
    Z,
    Y,
    vector(at, 0, 0),
  )

const plateEnds: Point2 = [
  SHIFTER_PLATE_Z - SHIFTER_PLATE_WIDTH / 2,
  SHIFTER_PLATE_Z + SHIFTER_PLATE_WIDTH / 2,
]

const shifterPlate = merge([
  orient(
    extrude(
      drill(polygon(rectangle(53, plateEnds[0], 211, plateEnds[1])), ...shifterPlateHoles),
      3,
    ),
    X,
    Z,
    vector(0, 625.5, 0),
  ),
  upright(3, 209.5, [590, 627], plateEnds, SHIFTER_PLATE_BOLTS_Z),
  ...SHIFTER_PLATE_BOLTS_Z.map((z) => upright(3, 168.5, [592, 624], [z - 15, z + 15], [z])),
  ...plateEnds.map((z, index) =>
    extrude(
      drill(
        polygon([[167, 627], [167, 592], [62, 592], [53, 602], [53, 627]]),
        ...HANDBRAKE_BOLTS_X.map((x): Hole => [x, HANDBRAKE_BOLT_Y, 4.3]),
      ),
      3,
    ).translate(0, 0, z + (index ? -1.5 : 1.5)),
  ),
])

const HANDBRAKE_INNER = plateEnds[0] - 1.5
const handbrakeSide = (z: number, radius: number) =>
  extrude(
    drill(
      polygon([[162, 627], [162, 584], [152, 579], [66, 594], [58, 602], [58, 627]]),
      ...HANDBRAKE_BOLTS_X.map((x): Hole => [x, HANDBRAKE_BOLT_Y, radius]),
      [149, 592, 4.5],
    ),
    3,
  ).translate(0, 0, z)

const HANDBRAKE_FACE_Z = HANDBRAKE_INNER - 1.5
const handbrakePlate = merge([
  orient(
    extrude(
      [200, 178, 58, 38]
        .flatMap((x) => [-15, 15].map((z) => slot([x, -455 + z - 5], [x, -455 + z + 5], 3.3)))
        .reduce(cut, polygon(rectangle(28, -484, 218, -426))),
      3,
    ),
    X,
    Z,
    vector(0, 628.5, 0),
  ),
  handbrakeSide(HANDBRAKE_INNER, 4.5),
  handbrakeSide(-482.5, 4.5),
  upright(3, 58, [600, 627], [-484, -426], []),
])

// Cradle

const CRADLE_BOLT: Point2 = [60, 14]
const LEG_BOLT: Point2 = [271, 55]

const cradleBracket = extrude(
  drill(
    polygon([
      ...arc(LEG_BOLT, 11, -90, 90, 8),
      [214, 66],
      [159, 25],
      ...arc(CRADLE_BOLT, 11, 90, 270, 8),
      [167, 3],
      [222, 44],
    ]),
    ...[LEG_BOLT, CRADLE_BOLT, [220, 55], [163, 14], [137, 14], [111, 14], [85, 14]].map(
      ([x, y]): Hole => [x!, y!, 4.5],
    ),
  ),
  3,
)

const cradle = merge([
  box(84, 2, 575).translate(42, 1, 0),
  box(2, 41, 575).translate(1, 20.5, 0),
  box(2, 14, 400).translate(83, 7, 0),
  ...mirrored((z) => [box(2, 26, 70).translate(83, 13, z)], 252),
  ...mirrored(
    (z) => [
      extrude(
        drill(polygon([[0, 0], [84, 0], [84, 26], [58, 27], [30, 34], [0, 41]]), [
          ...CRADLE_BOLT,
          4.3,
        ]),
        3,
      ).translate(0, 0, z),
    ],
    286,
  ),
])

// Hardware

const KNOB_HEAD: Point2[] = [90, 210, 330].flatMap((corner) =>
  arc(
    [15 * Math.cos((corner * Math.PI) / 180), 15 * Math.sin((corner * Math.PI) / 180)],
    7,
    corner - 60,
    corner + 60,
    4,
  ),
)

const knob = (length: number) =>
  merge([
    cylinder(3.9, length, -length / 2, 12),
    cylinder(9, 9, 4.5, 20),
    extrudeAlong(polygon(KNOB_HEAD), 13, Z, X, vector(0, 9, 0)),
  ])

/** The top of its nut is at 0, where it meets the tube. */
const foot = merge([
  cylinder(3.9, 18, 9, 12),
  hexNut(8, 4, 6).translate(0, -6, 0),
  cylinder(31, 4, -8, 32),
])

const WASHER: Layer = ['M8 washer', washer]
const SHORT_BOLT: Layer[] = [WASHER, ['M8 x 16', capBolt(16)]]
const LONG_BOLT: Layer[] = [WASHER, ['M8 x 55', capBolt(55)]]
const SHORT_KNOB: Layer[] = [['Knob 16', knob(16)]]
const LONG_KNOB: Layer[] = [['Knob 55', knob(55)]]

const ORIGIN = vector(0, 0, 0)
const degrees = (angle: number) => (angle * Math.PI) / 180

const nutOn = (page: number, at: ReturnType<typeof vector>, facing: typeof at, subassembly?: Subassembly) =>
  part('M8 nut', page, flangeNut, at, {
    approach: scale(facing, 60),
    rotation: rotationFromUp(facing),
    phase: Phase.LockNuts,
    subassembly,
  })

const hinged = ([x, y]: Point2, angle: number) => ({
  parkOffset: ORIGIN,
  hinge: { pivot: vector(x, y, 0), angle: degrees(angle) },
})

/** Hardware that comes fitted, so it does not travel. */
const fitted = (parts: Part[]) =>
  parts.map((piece): Part => ({ ...piece, approach: undefined, phase: undefined }))

function frameParts(): Part[] {
  const legs: Subassembly = { dockPage: 6.1, ...hinged(PIVOT, 66) }
  const folded: Subassembly = { dockPage: 6.2, ...hinged(PEDAL_HINGE, 53.4), parent: legs }
  return [
    part('Wheel stand', 6.1, rearLegs, ORIGIN, { subassembly: legs }),
    part('Wheel stand', 6.1, posts, ORIGIN),
    part('Wheel stand', 6.1, pedalFrame, ORIGIN, { subassembly: folded }),
    // Last, because the picture of the Part Number shows the last one.
    part('Wheel stand', 6.1, uprights, ORIGIN),
    ...SIDES.flatMap((side) => {
      const outward = outwardFrom(side)
      const inward = inwardFrom(side)
      return fitted([
        ...fasten(6.1, vector(...PIVOT, side * (POST_Z + 24)), outward, LONG_BOLT),
        nutOn(6.1, vector(...PIVOT, side * (POST_Z - 24)), inward),
        ...fasten(6.1, vector(...PIVOT_KNOB, side * (POST_Z + 24)), outward, LONG_KNOB),
        nutOn(6.1, vector(...PIVOT_KNOB, side * (POST_Z - 24)), inward),
        ...fasten(6.1, vector(...PEDAL_HINGE, side * 210.5), outward, LONG_BOLT, legs),
        nutOn(6.1, vector(...PEDAL_HINGE, side * 161.5), inward, legs),
      ])
    }),
    ...fasten(6.2, vector(...KNOB_SEAT, 0), Y, SHORT_KNOB),
  ]
}

function pedalParts(): Part[] {
  const subassembly = { dockPage: 8.1, parkOffset: vector(420, 150, 0) }
  return [
    part('Pedal plate', 7.1, pedalPlate, vector(...PEDAL_REAR_BOLT, 0), {
      rotation: new Quaternion().setFromAxisAngle(Z, PEDAL_TILT),
      subassembly,
    }),
    ...SIDES.flatMap((side) => {
      const outward = outwardFrom(side)
      const outside = side * (PEDAL_BRACKET_Z + 2)
      return [
        part('Pedal bracket', 7.1, pedalBracket(side), vector(0, 0, side * PEDAL_BRACKET_Z), {
          approach: scale(outward, 120),
          phase: Phase.Main,
          subassembly,
        }),
        ...fasten(7.1, vector(...PEDAL_REAR_BOLT, outside), outward, SHORT_BOLT, subassembly),
        ...fasten(7.2, vector(...PEDAL_FRONT_BOLT, outside), outward, SHORT_BOLT, subassembly),
        ...PEDAL_KNOBS.flatMap((at) => fasten(8.2, vector(...at, outside), outward, SHORT_KNOB)),
      ]
    }),
  ]
}

const wheelPlateParts = (): Part[] => [
  part('Wheel plate', 9.1, wheelPlate, ORIGIN, {
    approach: vector(0, 200, 0),
    phase: Phase.Main,
  }),
  ...SIDES.flatMap((side) =>
    WHEEL_PLATE_BOLTS.flatMap((at, index) => [
      ...fasten(index ? 9.2 : 9.1, vector(...at, side * 287.5), outwardFrom(side), LONG_BOLT),
      nutOn(index ? 9.2 : 9.1, vector(...at, side * (POST_Z - 18)), inwardFrom(side)),
    ]),
  ),
  ...SIDES.flatMap((side) =>
    [-23, -74].flatMap((up) =>
      fasten(10.1, vector(...onPost(up, 21), side * POST_Z), SEATWARD_OF_POST, SHORT_BOLT),
    ),
  ),
]

function shifterParts(): Part[] {
  const subassembly = { dockPage: 12.1, parkOffset: scale(SEATWARD_OF_POST, 180) }
  const left: Side = -1
  return [
    part('Shifter mount', 10.2, shifterMount, ORIGIN, { subassembly }),
    part('Shifter arm', 10.2, shifterArm, ORIGIN, {
      approach: vector(-200, 0, 0),
      phase: Phase.Main,
      subassembly,
    }),
    ...ARM_BOLTS.flatMap((x) =>
      SIDES.flatMap((side) =>
        fasten(
          10.2,
          vector(x, ARM_Y, -POST_Z + side * ARM_WALL),
          outwardFrom(side),
          SHORT_BOLT,
          subassembly,
        ),
      ),
    ),
    part('Shifter plate', 11.1, shifterPlate, ORIGIN, {
      approach: vector(0, 120, 0),
      phase: Phase.Main,
      subassembly,
    }),
    ...SHIFTER_PLATE_BOLTS_Z.flatMap((z) => [
      ...fasten(11.1, vector(211, ARM_Y, z), vector(1, 0, 0), LONG_BOLT, subassembly),
      nutOn(11.1, vector(167, ARM_Y, z), vector(-1, 0, 0), subassembly),
    ]),
    part('Handbrake plate', 11.2, handbrakePlate, ORIGIN, {
      approach: vector(0, 0, -120),
      phase: Phase.Main,
      subassembly,
    }),
    ...HANDBRAKE_BOLTS_X.flatMap((x) =>
      fasten(
        11.2,
        vector(x, HANDBRAKE_BOLT_Y, HANDBRAKE_FACE_Z),
        outwardFrom(left),
        SHORT_BOLT,
        subassembly,
        { enterFrom: { offset: vector(0, -90, 0), lift: 18 } },
      ),
    ),
    ...SHIFTER_BOLTS_UP.flatMap((up) =>
      fasten(12.1, vector(...onPost(up, 21), left * POST_Z), SEATWARD_OF_POST, SHORT_BOLT),
    ),
  ]
}

const footParts = (): Part[] =>
  [255, 845].flatMap((x) =>
    SIDES.map((side) =>
      part('Foot', 12.2, foot, vector(x, 10, side * POST_Z), {
        approach: vector(0, -100, 0),
        phase: Phase.Main,
      }),
    ),
  )

function cradleParts(): Part[] {
  const subassembly = { dockPage: 13.2, parkOffset: vector(-220, 0, 0) }
  return [
    part('Cradle', 13.1, cradle, ORIGIN, { subassembly }),
    ...SIDES.flatMap((side) => {
      const outward = outwardFrom(side)
      return [
        part('Cradle bracket', 13.1, cradleBracket, vector(0, 0, side * 289), {
          approach: scale(outward, 100),
          phase: Phase.Main,
          subassembly,
        }),
        ...fasten(13.1, vector(...CRADLE_BOLT, side * 290.5), outward, SHORT_BOLT, subassembly),
        ...fasten(13.2, vector(...LEG_BOLT, side * 290.5), outward, SHORT_BOLT),
      ]
    }),
  ]
}

export const buildModel = (): Part[] => [
  ...frameParts(),
  ...pedalParts(),
  ...wheelPlateParts(),
  ...shifterParts(),
  ...footParts(),
  ...cradleParts(),
]
