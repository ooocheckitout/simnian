import { CatmullRomCurve3, TubeGeometry, type BufferGeometry, type Vector3 } from 'three'
import { Phase, type Part, type Subassembly } from '../engine/guide'
import {
  capBolt,
  flangeNut,
  flatBolt,
  lockWasher,
  profile,
  revolve,
  slotNut,
  SUNK_BRACKET_WALL,
  sunkCornerBracket,
  tallBracket,
  washer,
} from '../engine/hardware'
import {
  ALONG_X,
  bracket,
  fasten,
  inwardFrom,
  nut,
  outwardFrom,
  part,
  SIDES,
  STANDING,
  type BracketKit,
  type BracketOptions,
  type Layer,
  type Side,
} from '../engine/parts'
import {
  box,
  countersink,
  cut,
  cylinder,
  extrude,
  hole,
  merge,
  move,
  negate,
  orient,
  plate,
  polygon,
  rectangle,
  rotationFromAxes,
  rotationFromUp,
  scale,
  vector,
  X,
  Y,
  Z,
  type Face,
  type Point2,
} from '../engine/primitives'

type RailHeight = 120 | 160

const seatRail = profile(40, 460)
const upright = profile(120, 780, true)
const wheelArm = profile(120, 180)

const railProfile = (height: RailHeight, length: number) => profile(height, length, true)

const logoBeam = (height: RailHeight) =>
  merge([profile(height, 580, true), box(3, height, 580).translate(-21.5, 0, 0)])

const seatRailEndCap = box(5, 40, 40)
const uprightEndCap = box(120, 5, 40)

const cornerBracketFor = (height: RailHeight) =>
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

const rubberFoot = revolve([
  [9, -25],
  [14, -25],
  [18, 0],
  [4.5, 0],
  [4.5, -12],
  [9, -12],
  [9, -25],
])

const SLIDER_BASE = 4

const seatSlider = merge([
  plate(polygon(rectangle(-210, -15, 210, 15)), SLIDER_BASE, [hole(-195, 0), hole(195, 0)])
    .rotateX(Math.PI / 2)
    .translate(0, SLIDER_BASE / 2, 0),
  box(340, 23 - SLIDER_BASE, 38).translate(0, (23 + SLIDER_BASE) / 2, 0),
])

const seatLever = new TubeGeometry(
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
function connectorBlock(height: RailHeight, side: Side) {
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

const connectorPlate = (side: Side) =>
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

const frontLogoPlate = (height: RailHeight) =>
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

const PLATE_THICKNESS = 8
const WHEEL_ARM_X = 930
const WHEEL_ARM_Y = 690
const SPACER_BOLT_X = 970

const wheelArmBolts = (face: Face) =>
  [-40, 0, 40].map((offset) => countersink(WHEEL_ARM_X, WHEEL_ARM_Y + offset, face))
const spacerBolts = [-40, 40].map((offset) => hole(SPACER_BOLT_X, WHEEL_ARM_Y + offset))

const WHEEL_SLOT_DROP = 45

const wheelSlot = (drop: number): Point2[] => [
  [982, 636 - drop],
  [982, 627 - drop],
  [1097, 580 - drop],
  [1097, 589 - drop],
]

const wheelMountPlate = (outside: Face) => plate(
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

const wheelInnerPlate = (inside: Face) => plate(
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

const SPACER_THICKNESS = 6
const wheelSpacer = plate(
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
const pedalSide = (outside: Face, handles: Point2[]) => plate(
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

const PEDAL_PLATE_BOLTS_X = [985, 1015, 1165, 1315, 1345]
const PEDAL_PLATE_BOLT_Z = 218
const PEDAL_CONNECTOR_Z = 242

const pedalConnector = (side: Side, boltsX: number[]) =>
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

const pedalPlate = (underside: Face) => plate(
  pedalPlateSlots.reduce(cut, polygon(rectangle(960, -240, 1370, 240))),
  5,
  PEDAL_PLATE_BOLTS_X.flatMap((x) =>
    [PEDAL_PLATE_BOLT_Z, -PEDAL_PLATE_BOLT_Z].map((z) => countersink(x, z, underside)),
  ),
).rotateX(Math.PI / 2)

const handle = merge([
  // An M8 x 25 stud, 1.5 mm short of the slot floor while the nut holds it loosely.
  capBolt(23),
  cylinder(8, 14, 7, 16),
  box(60, 11, 11).rotateZ(0.35).translate(26, 22, 0),
])

const trimStrip = (length: number) => box(length, 8, 2)
/** Cut where the upright and its brackets cover the slot. */
const frontTrimStrip = merge([
  trimStrip(338).translate(-219, 0, 0),
  trimStrip(238).translate(271, 0, 0),
])

type BothSides<T> = Record<Side, T>

interface TrakRacerVariant {
  railHeight: RailHeight
  partNumbers: {
    seatRail: string
    logoBeam: string
    crossBar: string
    sideRail: string
    frontRail: string
    upright: string
    wheelArm: string
    cornerBracket: string
    connectorPlate: BothSides<string>
    connectorBlock: string
    seatSlider: BothSides<string>
    seatLever: string
    wheelMountPlate: string
    wheelInnerPlate: string
    wheelSpacer: string
    pedalConnector: string
    pedalSide: string
    pedalPlate: string
    handle: string
    sideRailFootWasher: string
    trim: { seat: string; side: string; front: string }
  }
  pages: {
    seatRails: number
    seatSliders: number
    seatSliderDock: number
    sliderFrontNuts: number
    sliderRearBolts: number
    sliderFrontBolts: number
    crossBars: number
    seatDock: number
    sideRails: number
    sideRailFeet: number
    frontRails: number
    connectorPlates: BothSides<number>
    connectorBlocks: number
    sideRailDock: number
    rearCorners: number
    uprights: number
    uprightDock: number
    pedalSides: number
    pedalPlate: number
    pedalHandles: number
    pedalDock: number
    frontLogoPlate: number
    wheelArms: number
    wheelInnerPlates: number
    wheelSpacers: number
    wheelMountDock: BothSides<number>
    endCaps: number
    trim: number
  }
  sliderBolt: Layer[]
  frontLogoBolt: Layer[]
  pedalSideBolt: Layer[]
  pedalSideBoltsX: number[]
  pedalPlatePosition: 'above' | 'below'
}

const otherSide = (side: Side): Side => (side === 1 ? -1 : 1)

const NUT = 'NS-M8'
const DOWN = negate(Y)
const SEATWARD = negate(X)

const FLAT_16: Layer = ['SF-M8-16', flatBolt(16)]
const FLAT_20: Layer = ['SF-M8-20', flatBolt(20)]
const FLAT_25: Layer = ['SF-M8-25', flatBolt(25)]
const CAP_14: Layer = ['SH-M8-14', capBolt(14)]
const LOCK_WASHER: Layer = ['WL-M8', lockWasher]
const FLAT_WASHER: Layer = ['WF-M8-20', washer]
const CAP_20: Layer = ['SH-M8-20', capBolt(20)]
const CAP_25: Layer = ['SH-M8-25', capBolt(25)]
const CAP_35: Layer = ['SH-M8-35', capBolt(35)]

const BRACKET_KIT: BracketKit = {
  bracket: 'CB-40',
  nut: NUT,
  layers: [FLAT_16],
  geometry: sunkCornerBracket,
  wall: SUNK_BRACKET_WALL,
}

const SEAT_RAIL_Z = 192
const CROSS_BAR_X = 440
const SIDE_RAIL_Z = 310
const FRONT_RAIL_Z = 270
const FRONT_END = 1380
const UPRIGHT_X = 1040
const UPRIGHT_HEIGHT = 780

function slidIn(slotNutPart: Part, offset: Vector3): Part {
  return { ...slotNutPart, slotEntry: undefined, approach: offset }
}

function slidingBracket(options: BracketOptions, firstSlide: Vector3, secondSlide: Vector3) {
  const slides = [firstSlide, secondSlide]
  return bracket(BRACKET_KIT, options).map((piece) =>
    piece.partNumber === NUT ? slidIn(piece, slides.shift()!) : piece,
  )
}

function buildTrakRacer({
  railHeight,
  partNumbers,
  pages,
  sliderBolt,
  frontLogoBolt,
  pedalSideBolt,
  pedalSideBoltsX,
  pedalPlatePosition,
}: TrakRacerVariant): Part[] {
  const middle = railHeight / 2
  const slotHeights = [20, railHeight - 20]
  const tallBracket = cornerBracketFor(railHeight)
  const seatDock: Subassembly = { dockPage: pages.seatDock, parkOffset: vector(0, 180, 0) }

  function seatRailParts(side: Side): Part[] {
    const z = side * SEAT_RAIL_Z
    const capped = { phase: Phase.EndCaps }
    return [
      part(partNumbers.seatRail, pages.seatRails, seatRail, vector(230, railHeight + 20, z), {
        rotation: ALONG_X,
        subassembly: seatDock,
      }),
      ...[20, CROSS_BAR_X].flatMap((x) =>
        slidingBracket(
          {
            corner: vector(x, railHeight, side * (SEAT_RAIL_Z - 20)),
            firstNormal: inwardFrom(side),
            secondNormal: Y,
            page: pages.seatRails,
            dockPage: pages.seatDock,
            nutPage: pages.crossBars,
            subassembly: seatDock,
            firstSlot: X,
          },
          vector(x < 230 ? -120 : 120, 0, 0),
          scale(outwardFrom(side), 200),
        ),
      ),
      part('EC-40', pages.endCaps, seatRailEndCap, vector(-2.5, railHeight + 20, z), {
        ...capped,
        approach: vector(-90, 0, 0),
      }),
      part('EC-40', pages.endCaps, seatRailEndCap, vector(462.5, railHeight + 20, z), {
        ...capped,
        approach: vector(90, 0, 0),
      }),
    ]
  }

  function seatSliderParts(): Part[] {
    const top = railHeight + 40
    const subassembly = {
      dockPage: pages.seatSliderDock,
      parkOffset: vector(0, 160, 0),
      parent: seatDock,
    }
    // Bolts that wait while the sliders come down must come down with them.
    const sliderBoltDock = (page: number) =>
      page === pages.seatSliderDock ? subassembly : seatDock
    return [
      part(partNumbers.seatLever, pages.seatSliders, seatLever, vector(0, top + 14, 0), {
        approach: vector(160, 0, 0),
        subassembly,
        phase: Phase.Main,
      }),
      ...SIDES.flatMap((side) => {
        const z = side * SEAT_RAIL_Z
        const rear = vector(35, top, z)
        const front = vector(425, top, z)
        return [
          part(
            partNumbers.seatSlider[side],
            pages.seatSliders,
            seatSlider,
            vector(230, top, z),
            { subassembly },
          ),
          slidIn(nut(NUT, pages.seatSliderDock, rear, Y, X, seatDock), vector(-120, 0, 0)),
          slidIn(nut(NUT, pages.sliderFrontNuts, front, Y, X, seatDock), vector(120, 0, 0)),
          ...fasten(
            pages.sliderRearBolts,
            move(rear, Y, SLIDER_BASE),
            Y,
            sliderBolt,
            sliderBoltDock(pages.sliderRearBolts),
          ),
          ...fasten(
            pages.sliderFrontBolts,
            move(front, Y, SLIDER_BASE),
            Y,
            sliderBolt,
            sliderBoltDock(pages.sliderFrontBolts),
          ),
        ]
      }),
    ]
  }

  const crossBarParts = (): Part[] => [
    part(partNumbers.logoBeam, pages.crossBars, logoBeam(railHeight), vector(20, middle, 0)),
    part(
      partNumbers.crossBar,
      pages.crossBars,
      railProfile(railHeight, 580),
      vector(CROSS_BAR_X, middle, 0),
    ),
  ]

  const footAt = (
    page: number,
    x: number,
    z: number,
    slideIn: Vector3,
    washerNumber: string,
    subassembly: Subassembly,
  ): Part[] => {
    const surface = vector(x, 0, z)
    return [
      slidIn(nut(NUT, page, surface, DOWN, X, subassembly), slideIn),
      part('FR-01', page, rubberFoot, surface, {
        approach: vector(0, -70, 0),
        subassembly,
        phase: Phase.Main,
      }),
      ...fasten(page, move(surface, DOWN, 12), DOWN, [[washerNumber, washer], CAP_20], subassembly),
    ]
  }

  function sideRailParts(side: Side): Part[] {
    const outward = outwardFrom(side)
    const inward = inwardFrom(side)
    const subassembly = { dockPage: pages.sideRailDock, parkOffset: scale(outward, 260) }
    const plateBeforeBlock = pages.connectorPlates[side] < pages.connectorBlocks
    const rearZ = side * SIDE_RAIL_Z
    const frontZ = side * FRONT_RAIL_Z
    return [
      part(
        partNumbers.sideRail,
        pages.sideRails,
        railProfile(railHeight, 500),
        vector(290, middle, rearZ),
        { rotation: ALONG_X, subassembly },
      ),
      ...slotHeights.flatMap((y) =>
        slidingBracket(
          {
            corner: vector(CROSS_BAR_X - 20, y, side * 290),
            firstNormal: inward,
            secondNormal: SEATWARD,
            page: pages.sideRails,
            dockPage: pages.sideRailDock,
            subassembly,
          },
          vector(230, 0, 0),
          scale(outward, 120),
        ),
      ),
      ...footAt(
        pages.sideRailFeet,
        90,
        rearZ,
        vector(-140, 0, 0),
        partNumbers.sideRailFootWasher,
        subassembly,
      ),
      part(
        partNumbers.frontRail,
        pages.frontRails,
        railProfile(railHeight, 780),
        vector(990, middle, frontZ),
        { rotation: ALONG_X, subassembly },
      ),
      ...footAt(pages.frontRails, 740, frontZ, vector(-220, 0, 0), 'WF-M8-16', subassembly),
      ...footAt(pages.frontRails, 1330, frontZ, vector(140, 0, 0), 'WF-M8-16', subassembly),
      part(
        partNumbers.connectorPlate[side],
        pages.connectorPlates[side],
        connectorPlate(side),
        vector(0, -2, 0),
        { approach: vector(0, -80, 0), subassembly, phase: Phase.Main },
      ),
      ...[460, 505, 635, 680].flatMap((x) => {
        const surface = vector(x, 0, x < 540 ? rearZ : frontZ)
        const plateNut = nut(NUT, pages.connectorPlates[side], surface, DOWN, X, subassembly)
        return [
          plateBeforeBlock
            ? slidIn(plateNut, vector(x < 540 ? 110 : -110, 0, 0))
            : plateNut,
          ...fasten(
            pages.connectorPlates[side],
            move(surface, DOWN, 4),
            DOWN,
            [FLAT_16],
            subassembly,
          ),
        ]
      }),
      part(
        partNumbers.connectorBlock,
        pages.connectorBlocks,
        connectorBlock(railHeight, side),
        vector(0, middle, 0),
        {
          approach: vector(0, plateBeforeBlock ? 200 : -200, 0),
          subassembly,
          phase: Phase.Main,
        },
      ),
      ...slotHeights.flatMap((y) => [
        ...fasten(
          pages.connectorBlocks,
          vector(554, y, rearZ),
          X,
          [LOCK_WASHER, CAP_35],
          subassembly,
        ),
        ...fasten(
          pages.connectorBlocks,
          vector(586, y, frontZ),
          SEATWARD,
          [LOCK_WASHER, CAP_35],
          subassembly,
        ),
      ]),
    ]
  }

  function rearCornerParts(side: Side): Part[] {
    const outward = outwardFrom(side)
    const page = pages.rearCorners
    return [
      part(partNumbers.cornerBracket, page, tallBracket, vector(40, middle, side * 290), {
        approach: vector(0, 220, 0),
        rotation: rotationFromAxes(SEATWARD, outward),
        phase: Phase.Main,
      }),
      ...slotHeights.flatMap((y) => [
        ...fasten(page, vector(36, y, side * SIDE_RAIL_Z), SEATWARD, [FLAT_20], undefined, {
          half: 1,
        }),
        ...fasten(page, vector(20, y, side * 294), outward, [FLAT_20], undefined, { half: 2 }),
      ]),
    ]
  }

  function uprightParts(side: Side): Part[] {
    const outward = outwardFrom(side)
    const z = side * SIDE_RAIL_Z
    const subassembly = { dockPage: pages.uprightDock, parkOffset: scale(outward, 240) }
    return [
      part(
        partNumbers.upright,
        pages.uprights,
        upright,
        vector(UPRIGHT_X, UPRIGHT_HEIGHT / 2, z),
        { rotation: STANDING, subassembly },
      ),
      part('EC-120', pages.endCaps, uprightEndCap, vector(UPRIGHT_X, UPRIGHT_HEIGHT + 2.5, z), {
        approach: vector(0, 90, 0),
        phase: Phase.EndCaps,
      }),
      ...[X, SEATWARD].flatMap((facing) => {
        const corner = move(vector(UPRIGHT_X, middle, side * 290), facing, 60)
        return [
          part(partNumbers.cornerBracket, pages.uprights, tallBracket, corner, {
            approach: scale(facing, 80),
            rotation: rotationFromAxes(facing, outward),
            subassembly,
            phase: Phase.Main,
          }),
          ...slotHeights.flatMap((y) => {
            const onUpright = move(corner, outward, 20).setY(y)
            const onRail = move(corner, facing, 20).setY(y)
            return [
              slidIn(
                nut(NUT, pages.uprights, onUpright, facing, Y, subassembly),
                vector(0, -railHeight - 70, 0),
              ),
              ...fasten(
                pages.uprights,
                move(onUpright, facing, 4),
                facing,
                [FLAT_16],
                subassembly,
              ),
              slidIn(
                nut(NUT, pages.uprightDock, onRail, outward, X),
                vector(FRONT_END + 80 - (UPRIGHT_X - 80), 0, 0),
              ),
              ...fasten(
                pages.uprightDock,
                move(onRail, outward, 4),
                outward,
                [FLAT_16],
                subassembly,
              ),
            ]
          }),
        ]
      }),
    ]
  }

  function pedalParts(): Part[] {
    const isAbove = pedalPlatePosition === 'above'
    const base = isAbove ? railHeight + 35 : 5
    const away = isAbove ? DOWN : Y
    const subassembly = { dockPage: pages.pedalDock, parkOffset: vector(460, 0, 0) }
    const heightOf = (y: number) => base + away.y * y
    const handles = isAbove
      ? [
          { x: 1010, y: 20 },
          { x: 1250, y: railHeight - 20 },
        ]
      : [
          { x: 1120, y: railHeight - 20 },
          { x: 1005, y: railHeight - 20 },
        ]
    const oriented = (geometry: BufferGeometry) =>
      isAbove ? geometry.clone().rotateX(Math.PI) : geometry
    // Turning the plate over for the upper mount also swaps its faces.
    const outsideOf = (railSide: Side) => (isAbove ? otherSide(railSide) : railSide)
    const handleHoles = handles.map(({ x, y }): [number, number] => [x, away.y * (y - base)])
    return [
      part(partNumbers.pedalPlate, pages.pedalPlate, pedalPlate(isAbove ? -1 : 1), vector(0, heightOf(-2.5), 0), {
        approach: scale(away, -70),
        subassembly,
        phase: Phase.Main,
      }),
      ...SIDES.flatMap((railSide) => {
        const inward = inwardFrom(railSide)
        return [
          part(
            partNumbers.pedalConnector,
            pages.pedalSides,
            oriented(pedalConnector(outsideOf(railSide), pedalSideBoltsX)),
            vector(0, base, railSide * 242),
            { subassembly },
          ),
          part(partNumbers.pedalSide, pages.pedalSides, oriented(pedalSide(outsideOf(railSide), handleHoles)), vector(0, base, railSide * 246.5), {
            approach: scale(inward, -90),
            subassembly,
            phase: Phase.Main,
          }),
          ...pedalSideBoltsX.flatMap((x) => [
            ...fasten(
              pages.pedalSides,
              vector(x, heightOf(18), railSide * 249),
              negate(inward),
              pedalSideBolt,
              subassembly,
            ),
            part('NF-M8', pages.pedalSides, flangeNut, vector(x, heightOf(18), railSide * 240), {
              approach: scale(inward, 80),
              rotation: rotationFromUp(inward),
              subassembly,
              phase: Phase.LockNuts,
            }),
          ]),
          ...PEDAL_PLATE_BOLTS_X.flatMap((x) => [
            ...fasten(
              pages.pedalPlate,
              vector(x, heightOf(-5), railSide * PEDAL_PLATE_BOLT_Z),
              negate(away),
              [FLAT_20],
              subassembly,
            ),
            part('NF-M8', pages.pedalPlate, flangeNut, vector(x, heightOf(4), railSide * PEDAL_PLATE_BOLT_Z), {
              approach: scale(away, 80),
              rotation: rotationFromUp(away),
              subassembly,
              phase: Phase.LockNuts,
            }),
          ]),
          ...handles.flatMap(({ x, y }) => [
            ...fasten(
              pages.pedalHandles,
              vector(x, y, railSide * 244),
              inward,
              [FLAT_WASHER, LOCK_WASHER, [partNumbers.handle, handle]],
              subassembly,
            ),
            part(NUT, pages.pedalHandles, slotNut, vector(x, y, railSide * 254.6), {
              approach: scale(inward, -80),
              rotation: rotationFromAxes(negate(Y), inward),
              subassembly,
              phase: Phase.LastSlotNuts,
            }),
          ]),
        ]
      }),
    ]
  }

  const frontLogoParts = (): Part[] => [
    part('FLP', pages.frontLogoPlate, frontLogoPlate(railHeight), vector(FRONT_END + 4, 0, 0), {
      approach: vector(70, 0, 0),
      phase: Phase.Main,
    }),
    ...SIDES.flatMap((side) =>
      slotHeights.flatMap((y) =>
        fasten(
          pages.frontLogoPlate,
          vector(FRONT_END + 4, y, side * FRONT_RAIL_Z),
          X,
          frontLogoBolt,
        ),
      ),
    ),
  ]

  function wheelMountParts(side: Side): Part[] {
    const outward = outwardFrom(side)
    const inward = inwardFrom(side)
    const dockPage = pages.wheelMountDock[side]
    const subassembly = { dockPage, parkOffset: vector(-260, 60, 0) }
    const plateFace = 290 - PLATE_THICKNESS
    const armEnd = plateFace - 180
    const innerFace = armEnd - PLATE_THICKNESS
    return [
      part(
        partNumbers.wheelArm,
        pages.wheelArms,
        wheelArm,
        vector(WHEEL_ARM_X, WHEEL_ARM_Y, side * (plateFace - 90)),
        { subassembly },
      ),
      part(
        partNumbers.wheelMountPlate,
        pages.wheelArms,
        wheelMountPlate(side),
        vector(0, 0, side * (290 - PLATE_THICKNESS / 2)),
        { approach: scale(outward, 90), subassembly, phase: Phase.Main },
      ),
      part(
        partNumbers.wheelInnerPlate,
        pages.wheelInnerPlates,
        wheelInnerPlate(otherSide(side)),
        vector(0, 0, side * (armEnd - PLATE_THICKNESS / 2)),
        { approach: scale(inward, 25), subassembly, phase: Phase.Main },
      ),
      ...[-40, 0, 40].flatMap((offset) => [
        ...fasten(
          pages.wheelArms,
          vector(WHEEL_ARM_X, WHEEL_ARM_Y + offset, side * 290),
          outward,
          [FLAT_20],
          subassembly,
        ),
        ...fasten(
          pages.wheelInnerPlates,
          vector(WHEEL_ARM_X, WHEEL_ARM_Y + offset, side * innerFace),
          inward,
          [FLAT_20],
          subassembly,
          // The two arms face each other, so there is little room between them.
          { reach: 60 },
        ),
      ]),
      part(
        partNumbers.wheelSpacer,
        pages.wheelSpacers,
        wheelSpacer,
        vector(0, 0, side * (innerFace - SPACER_THICKNESS / 2)),
        { approach: scale(inward, 80), subassembly, phase: Phase.Main },
      ),
      ...[-40, 40].flatMap((offset) =>
        fasten(
          pages.wheelSpacers,
          // The screw stops flush with the spacer, as the manual asks.
          vector(
            SPACER_BOLT_X,
            WHEEL_ARM_Y + offset,
            side * (armEnd + 25 - PLATE_THICKNESS - SPACER_THICKNESS),
          ),
          outward,
          [CAP_25],
          subassembly,
        ),
      ),
      ...[0, WHEEL_SLOT_DROP].flatMap((drop) =>
        [
          { x: UPRIGHT_X - 40, y: 624 },
          { x: UPRIGHT_X + 40, y: 591 },
        ].flatMap(({ x, y }) => [
          slidIn(
            nut(NUT, dockPage, vector(x, y - drop, side * 290), inward, Y),
            vector(0, UPRIGHT_HEIGHT + 70 - y + WHEEL_SLOT_DROP, 0),
          ),
          ...fasten(dockPage, vector(x, y - drop, side * plateFace), inward, [
            FLAT_WASHER,
            LOCK_WASHER,
            CAP_25,
          ], subassembly),
        ]),
      ),
    ]
  }

  function trimParts(side: Side): Part[] {
    const outward = outwardFrom(side)
    const strip = (partNumber: string, geometry: BufferGeometry, position: Vector3) =>
      part(partNumber, pages.trim, geometry, position, {
        approach: scale(outward, 120),
        phase: Phase.Main,
      })
    const { seat, side: sideTrim, front } = partNumbers.trim
    return [
      strip(seat, trimStrip(460), vector(230, railHeight + 20, side * (SEAT_RAIL_Z + 19))),
      ...slotHeights.flatMap((y) => [
        strip(sideTrim, trimStrip(500), vector(290, y, side * 329)),
        strip(front, frontTrimStrip, vector(990, y, side * 289)),
      ]),
    ]
  }

  return [
    ...SIDES.flatMap(seatRailParts),
    ...seatSliderParts(),
    ...crossBarParts(),
    ...SIDES.flatMap(sideRailParts),
    ...SIDES.flatMap(rearCornerParts),
    ...SIDES.flatMap(uprightParts),
    ...pedalParts(),
    ...frontLogoParts(),
    ...SIDES.flatMap(wheelMountParts),
    ...SIDES.flatMap(trimParts),
  ]
}

export const buildTr120s = () =>
  buildTrakRacer({
    railHeight: 120,
    partNumbers: {
      seatRail: 'AP-4040-460',
      logoBeam: 'AP-40120-580-1',
      crossBar: 'AP-40120-580',
      sideRail: 'AP-40120-500',
      frontRail: 'AP-40120-780-B',
      upright: 'AP-40120-780-A',
      wheelArm: 'TR-40120-180',
      cornerBracket: 'CB-120',
      connectorPlate: { 1: 'MCP-01', [-1]: 'MCP-02' },
      connectorBlock: 'MCP-03',
      seatSlider: { 1: 'SSR-R', [-1]: 'SSL-L' },
      seatLever: 'SSL-01',
      wheelMountPlate: 'PIO',
      wheelInnerPlate: 'PMM',
      wheelSpacer: 'PM',
      pedalConnector: 'TR80-PPC',
      pedalSide: 'TR80-PPSM',
      pedalPlate: 'TR80-PP',
      handle: 'OHK-M8-25',
      sideRailFootWasher: 'WF-M8-16',
      trim: { seat: 'PS-6040', side: 'PS-6040', front: 'PS-6040' },
    },
    pages: {
      seatRails: 5.1,
      crossBars: 5.2,
      seatDock: 5.2,
      seatSliders: 6.1,
      seatSliderDock: 6.2,
      sliderRearBolts: 6.2,
      sliderFrontNuts: 6.3,
      sliderFrontBolts: 6.3,
      sideRails: 6.4,
      sideRailFeet: 7.1,
      frontRails: 7.2,
      connectorPlates: { 1: 7.3, [-1]: 7.4 },
      connectorBlocks: 8.1,
      sideRailDock: 8.2,
      rearCorners: 8.3,
      uprights: 9.1,
      uprightDock: 9.2,
      wheelArms: 9.3,
      wheelInnerPlates: 10.1,
      wheelSpacers: 10.2,
      wheelMountDock: { [-1]: 10.3, 1: 10.4 },
      endCaps: 11.1,
      trim: 11.2,
      pedalSides: 13.1,
      pedalPlate: 13.2,
      pedalHandles: 14.1,
      pedalDock: 14.2,
      frontLogoPlate: 14.3,
    },
    sliderBolt: [CAP_14],
    frontLogoBolt: [FLAT_20],
    pedalSideBolt: [FLAT_25],
    pedalSideBoltsX: [1000, 1330],
    pedalPlatePosition: 'above',
  })

export const buildTr160s = () =>
  buildTrakRacer({
    railHeight: 160,
    partNumbers: {
      seatRail: 'TR-4040-460',
      logoBeam: 'TR-16040-580-R',
      crossBar: 'TR-16040-580',
      sideRail: 'TR-16040-500',
      frontRail: 'TR-16040-780',
      upright: 'TR-12040-780',
      wheelArm: 'TR-12040-180',
      cornerBracket: 'BC-160',
      connectorPlate: { 1: 'MC-S', [-1]: 'MC-S' },
      connectorBlock: 'BCH',
      seatSlider: { 1: 'SS-02', [-1]: 'SS-02' },
      seatLever: 'SS-01',
      wheelMountPlate: 'WM-TR1-PP',
      wheelInnerPlate: 'WM-TR1-WP',
      wheelSpacer: 'WM-TR1-FN',
      pedalConnector: 'PP-NP-LB',
      pedalSide: 'PP-NP',
      pedalPlate: 'PP-80-TP',
      handle: 'SL-M8-25',
      sideRailFootWasher: 'WF-M8-20',
      trim: { seat: 'PS-460-R', side: 'PS-500-R', front: 'PS-780-R' },
    },
    pages: {
      seatRails: 9.1,
      seatSliders: 9.2,
      seatSliderDock: 10.1,
      sliderFrontNuts: 10.1,
      sliderFrontBolts: 10.2,
      sliderRearBolts: 11,
      crossBars: 12.1,
      seatDock: 12.2,
      sideRails: 13.1,
      sideRailFeet: 13.2,
      frontRails: 14.1,
      connectorBlocks: 14.2,
      connectorPlates: { 1: 15.1, [-1]: 15.1 },
      sideRailDock: 15.2,
      rearCorners: 16.1,
      uprights: 16.2,
      uprightDock: 17,
      pedalSides: 19.1,
      pedalPlate: 19.2,
      pedalHandles: 20,
      pedalDock: 21,
      frontLogoPlate: 22,
      wheelArms: 34.1,
      wheelInnerPlates: 34.2,
      wheelSpacers: 35.1,
      wheelMountDock: { 1: 35.2, [-1]: 35.2 },
      endCaps: 53.1,
      trim: 53.2,
    },
    sliderBolt: [LOCK_WASHER, CAP_14],
    frontLogoBolt: [FLAT_16],
    pedalSideBolt: [FLAT_20],
    pedalSideBoltsX: [1000, 1090, 1210, 1330],
    pedalPlatePosition: 'below',
  })
