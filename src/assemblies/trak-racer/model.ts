import type { BufferGeometry, Vector3 } from 'three'
import {
  SUNK_BRACKET_WALL,
  capBolt,
  flangeNut,
  flatBolt,
  lockWasher,
  slotNut,
  sunkCornerBracket,
  washer,
} from '../../scene/hardware'
import { X, Y, move, negate, rotationFromAxes, rotationFromUp, scale, vector } from '../../scene/primitives'
import {
  ALONG_X,
  SIDES,
  STANDING,
  bracket,
  fasten,
  inwardFrom,
  nut,
  outwardFrom,
  part,
  type BracketKit,
  type BracketOptions,
  type Layer,
  type Side,
} from '../parts'
import { Phase } from '../phases'
import type { Part, Subassembly } from '../types'
import {
  PEDAL_PLATE_BOLTS_X,
  PEDAL_PLATE_BOLT_Z,
  PLATE_THICKNESS,
  SLIDER_BASE,
  SPACER_BOLT_X,
  SPACER_THICKNESS,
  WHEEL_ARM_X,
  WHEEL_ARM_Y,
  WHEEL_SLOT_DROP,
  connectorBlock,
  connectorPlate,
  cornerBracketFor,
  frontLogoPlate,
  frontTrimStrip,
  handle,
  logoBeam,
  pedalConnector,
  pedalPlate,
  pedalSide,
  railProfile,
  rubberFoot,
  seatLever,
  seatRail,
  seatRailEndCap,
  seatSlider,
  trimStrip,
  upright,
  uprightEndCap,
  wheelArm,
  wheelInnerPlate,
  wheelMountPlate,
  wheelSpacer,
  type RailHeight,
} from './geometry'

type BothSides<T> = Record<Side, T>

export interface TrakRacerVariant {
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

export const FLAT_16: Layer = ['SF-M8-16', flatBolt(16)]
export const FLAT_20: Layer = ['SF-M8-20', flatBolt(20)]
export const FLAT_25: Layer = ['SF-M8-25', flatBolt(25)]
export const CAP_14: Layer = ['SH-M8-14', capBolt(14)]
export const LOCK_WASHER: Layer = ['WL-M8', lockWasher]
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

export function buildTrakRacer({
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
