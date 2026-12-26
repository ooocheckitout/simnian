import { CatmullRomCurve3, TubeGeometry } from 'three'
import { capBolt, profile, revolve, tallBracket } from '../../scene/hardware'
import {
  Y,
  Z,
  box,
  cut,
  cylinder,
  extrude,
  extrudeAlong,
  merge,
  polygon,
  rectangle,
  vector,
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
  tallBracket(
    height,
    40,
    4,
    polygon([
      [4, 4],
      [40, 4],
      [4, 40],
    ]),
  )

export const rubberFoot = revolve([
  [9, -25],
  [14, -25],
  [18, 0],
  [4.5, 0],
  [4.5, -12],
  [9, -12],
  [9, -25],
])

export const seatSlider = merge([
  box(420, 9, 30).translate(0, 4.5, 0),
  box(340, 14, 38).translate(0, 16, 0),
])

export const seatLever = new TubeGeometry(
  new CatmullRomCurve3(
    [
      [250, 170],
      [330, 165],
      [430, 120],
      [470, 90],
      [470, -90],
      [430, -120],
      [330, -165],
      [250, -170],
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

export const connectorBlock = (height: RailHeight, side: Side) =>
  extrude(
    polygon(
      mirrorAcross(side, [
        [540, 290],
        [540, 330],
        [554, 330],
        [558, 302],
        [600, 290],
        [600, 250],
        [586, 250],
        [582, 278],
      ]),
    ),
    height,
  ).rotateX(Math.PI / 2)

export const connectorPlate = (side: Side) =>
  extrude(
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
  ).rotateX(Math.PI / 2)

export const frontLogoPlate = (height: RailHeight) =>
  extrudeAlong(
    polygon([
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
    ]),
    4,
    Z,
    Y,
  )

export const PLATE_THICKNESS = 8
export const WHEEL_SLOT_DROP = 45

const wheelSlot = (drop: number): Point2[] => [
  [982, 636 - drop],
  [982, 627 - drop],
  [1097, 580 - drop],
  [1097, 589 - drop],
]

export const wheelMountPlate = extrude(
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
)

export const wheelInnerPlate = extrude(
  polygon([
    [908, 752],
    [975, 752],
    [992, 735],
    [992, 645],
    [975, 628],
    [908, 628],
  ]),
  PLATE_THICKNESS,
)

export const wheelSpacer = extrude(polygon(rectangle(955, 630, 985, 750)), 6)

const pedalSideOutline: Point2[] = [
  [960, 0],
  [1370, 0],
  [1370, 45],
  [1290, 70],
  [1240, 150],
  [985, 150],
  [960, 60],
]

export const pedalSide = extrude(
  cut(
    cut(
      cut(cut(polygon(pedalSideOutline), rectangle(1190, 14, 1350, 23)), rectangle(980, 14, 1110, 23)),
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
)

export const pedalConnector = (side: Side) =>
  merge([
    box(400, 40, 4).translate(1165, 20, 0),
    box(400, 4, 36).translate(1165, 2, side * -20),
  ])

const pedalPlateSlots = [1010, 1060, 1110, 1160, 1210, 1260, 1310].flatMap((x) =>
  [-160, -80, 0, 80, 160].map((z): Point2[] => rectangle(x - 4, z - 28, x + 4, z + 28)),
)

export const pedalPlate = extrude(
  pedalPlateSlots.reduce(cut, polygon(rectangle(960, -240, 1370, 240))),
  5,
).rotateX(Math.PI / 2)

export const handle = merge([
  capBolt(25),
  cylinder(8, 14, 7, 16),
  box(60, 11, 11).rotateZ(0.35).translate(26, 22, 0),
])

export const trimStrip = (length: number) => box(length, 8, 2)
