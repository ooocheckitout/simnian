import { CatmullRomCurve3, TubeGeometry } from 'three'
import { capBolt, profile, revolve, tallBracket } from '../../scene/hardware'
import {
  Y,
  Z,
  box,
  countersink,
  cut,
  cylinder,
  extrude,
  hole,
  merge,
  orient,
  plate,
  polygon,
  rectangle,
  vector,
  type Face,
  type Point2,
} from '../../scene/primitives'
import type { Side } from '../parts'

export type RailHeight = 120 | 160

export const seatRail = profile(40, 460)
export const upright = profile(120, 780, true)
export const wheelArm = profile(120, 180)

export const railProfile = (height: RailHeight, length: number) => profile(height, length, true)

export const logoBeam = (height: RailHeight) =>
  merge([profile(height, 580, true), box(3, height, 580).translate(-21.5, 0, 0)])

export const seatRailEndCap = box(5, 40, 40)
export const uprightEndCap = box(120, 5, 40)

export const cornerBracketFor = (height: RailHeight) =>
  tallBracket({
    height,
    size: 40,
    wall: 4,
    middle: polygon([
      [4, 4],
      [40, 4],
      [4, 40],
    ]),
    bolts: [20, 20],
    isSunk: true,
  })

export const rubberFoot = revolve([
  [9, -25],
  [14, -25],
  [18, 0],
  [4.5, 0],
  [4.5, -12],
  [9, -12],
  [9, -25],
])

export const SLIDER_BASE = 4

export const seatSlider = merge([
  plate(polygon(rectangle(-210, -15, 210, 15)), SLIDER_BASE, [hole(-195, 0), hole(195, 0)])
    .rotateX(Math.PI / 2)
    .translate(0, SLIDER_BASE / 2, 0),
  box(340, 23 - SLIDER_BASE, 38).translate(0, (23 + SLIDER_BASE) / 2, 0),
])

export const seatLever = new TubeGeometry(
  new CatmullRomCurve3(
    [
      [250, 167],
      [330, 165],
      [430, 120],
      [470, 90],
      [470, -90],
      [430, -120],
      [330, -165],
      [250, -167],
    ].map(([x, z]) => vector(x!, 0, z!)),
    false,
    'catmullrom',
    0.1,
  ),
  64,
  5,
  12,
)

const mirrorAcross = (side: Side, points: Point2[]) =>
  points.map(([x, across]): Point2 => [x, side * across])

/** A flange against each rail end, with a web between them. */
export function connectorBlock(height: RailHeight, side: Side) {
  const flange = (x: number, from: number, to: number, bolts: number) =>
    orient(
      plate(
        polygon(mirrorAcross(side, rectangle(-height / 2, from, height / 2, to))),
        14,
        [20 - height / 2, height / 2 - 20].map((y) => hole(y, side * bolts)),
      ),
      Y,
      Z,
      vector(x, 0, 0),
    )
  const web = extrude(
    polygon(
      mirrorAcross(side, [
        [540, 290],
        [540, 302],
        [554, 302],
        [600, 290],
        [600, 278],
        [586, 278],
      ]),
    ),
    height,
  ).rotateX(Math.PI / 2)
  return merge([flange(547, 302, 330, 310), web, flange(593, 250, 278, 270)])
}

export const connectorPlate = (side: Side) =>
  plate(
    polygon(
      mirrorAcross(side, [
        [440, 296],
        [440, 324],
        [530, 324],
        [615, 284],
        [700, 284],
        [700, 256],
        [610, 256],
        [525, 296],
      ]),
    ),
    4,
    [
      ...[460, 505].map((x) => countersink(x, side * 310, 1)),
      ...[635, 680].map((x) => countersink(x, side * 270, 1)),
    ],
  ).rotateX(Math.PI / 2)

export const frontLogoPlate = (height: RailHeight) =>
  orient(
    plate(polygon([
      [-290, 4],
      [290, 4],
      [290, height - 4],
      [250, height - 4],
      [250, height - 35],
      [235, height - 50],
      [-235, height - 50],
      [-250, height - 35],
      [-250, height - 4],
      [-290, height - 4],
    ]), 4, [-270, 270].flatMap((z) =>
      [20, height - 20].map((y) => countersink(z, y, -1)),
    )),
    Z,
    Y,
    vector(-2, 0, 0),
  )

export const PLATE_THICKNESS = 8
export const WHEEL_ARM_X = 930
export const WHEEL_ARM_Y = 690
export const SPACER_BOLT_X = 970

const wheelArmBolts = (face: Face) =>
  [-40, 0, 40].map((offset) => countersink(WHEEL_ARM_X, WHEEL_ARM_Y + offset, face))
const spacerBolts = [-40, 40].map((offset) => hole(SPACER_BOLT_X, WHEEL_ARM_Y + offset))

export const WHEEL_SLOT_DROP = 45

const wheelSlot = (drop: number): Point2[] => [
  [982, 636 - drop],
  [982, 627 - drop],
  [1097, 580 - drop],
  [1097, 589 - drop],
]

export const wheelMountPlate = (outside: Face) => plate(
  cut(
    cut(
      polygon([
        [905, 752],
        [958, 752],
        [1112, 640],
        [1112, 515],
        [1000, 515],
        [905, 610],
      ]),
      wheelSlot(0),
    ),
    wheelSlot(WHEEL_SLOT_DROP),
  ),
  PLATE_THICKNESS,
  wheelArmBolts(outside),
)

export const wheelInnerPlate = (inside: Face) => plate(
  polygon([
    [908, 752],
    [975, 752],
    [992, 735],
    [992, 645],
    [975, 628],
    [908, 628],
  ]),
  PLATE_THICKNESS,
  [...wheelArmBolts(inside), ...spacerBolts],
)

export const SPACER_THICKNESS = 6
export const wheelSpacer = plate(
  polygon(rectangle(955, 630, 985, 750)),
  SPACER_THICKNESS,
  spacerBolts,
)

const pedalSideOutline: Point2[] = [
  [960, 0],
  [1370, 0],
  [1370, 45],
  [1290, 70],
  [1240, 150],
  [985, 150],
  [960, 60],
]

/** The two long slots hold countersunk screws. The handles go through their own holes. */
export const pedalSide = (outside: Face, handles: Point2[]) => plate(
  cut(
    cut(
      polygon(pedalSideOutline),
      [
        [1010, 42],
        [1080, 42],
        [1080, 132],
        [1030, 132],
      ],
    ),
    [
      [1150, 42],
      [1225, 42],
      [1200, 132],
      [1150, 132],
    ],
  ),
  5,
  [
    countersink(1270, 18, outside, 150),
    countersink(1045, 18, outside, 120),
    ...handles.map(([x, y]) => hole(x, y)),
  ],
)

export const PEDAL_PLATE_BOLTS_X = [985, 1015, 1165, 1315, 1345]
export const PEDAL_PLATE_BOLT_Z = 218
const PEDAL_CONNECTOR_Z = 242

export const pedalConnector = (side: Side, boltsX: number[]) =>
  merge([
    plate(polygon(rectangle(965, 0, 1365, 40)), 4, boltsX.map((x) => hole(x, 18))),
    plate(
      polygon(mirrorAcross(side, rectangle(965, -38, 1365, -2))),
      4,
      PEDAL_PLATE_BOLTS_X.map((x) => hole(x, side * (PEDAL_PLATE_BOLT_Z - PEDAL_CONNECTOR_Z))),
    )
      .rotateX(Math.PI / 2)
      .translate(0, 2, 0),
  ])

const pedalPlateSlots = [1010, 1060, 1110, 1160, 1210, 1260, 1310].flatMap((x) =>
  [-160, -80, 0, 80, 160].map((z): Point2[] => rectangle(x - 4, z - 28, x + 4, z + 28)),
)

export const pedalPlate = (underside: Face) => plate(
  pedalPlateSlots.reduce(cut, polygon(rectangle(960, -240, 1370, 240))),
  5,
  PEDAL_PLATE_BOLTS_X.flatMap((x) =>
    [PEDAL_PLATE_BOLT_Z, -PEDAL_PLATE_BOLT_Z].map((z) => countersink(x, z, underside)),
  ),
).rotateX(Math.PI / 2)

export const handle = merge([
  // An M8 x 25 stud, 1.5 mm short of the slot floor while the nut holds it loosely.
  capBolt(23),
  cylinder(8, 14, 7, 16),
  box(60, 11, 11).rotateZ(0.35).translate(26, 22, 0),
])

export const trimStrip = (length: number) => box(length, 8, 2)
/** Cut where the upright and its brackets cover the slot. */
export const frontTrimStrip = merge([
  trimStrip(338).translate(-219, 0, 0),
  trimStrip(238).translate(271, 0, 0),
])
