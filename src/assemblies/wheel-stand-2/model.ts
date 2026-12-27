import { Quaternion } from 'three'
import { capBolt, flangeNut, washer } from '../../scene/hardware'
import { Y, Z, rotationFromUp, scale, vector, type Point2 } from '../../scene/primitives'
import { SIDES, fasten, inwardFrom, outwardFrom, part, type Layer, type Side } from '../parts'
import { Phase } from '../phases'
import type { Part, Subassembly } from '../types'
import {
  ARM_BOLTS,
  ARM_WALL,
  ARM_Y,
  CRADLE_BOLT,
  HANDBRAKE_BOLTS_X,
  HANDBRAKE_BOLT_Y,
  HANDBRAKE_FACE_Z,
  KNOB_SEAT,
  LEG_BOLT,
  PEDAL_BRACKET_Z,
  PEDAL_FRONT_BOLT,
  PEDAL_HINGE,
  PEDAL_KNOBS,
  PEDAL_REAR_BOLT,
  PEDAL_TILT,
  PIVOT,
  PIVOT_KNOB,
  POST_Z,
  SEATWARD_OF_POST,
  SHIFTER_BOLTS_UP,
  SHIFTER_PLATE_BOLTS_Z,
  WHEEL_PLATE_BOLTS,
  cradle,
  cradleBracket,
  foot,
  handbrakePlate,
  knob,
  onPost,
  pedalBracket,
  pedalFrame,
  pedalPlate,
  posts,
  rearLegs,
  shifterArm,
  shifterMount,
  shifterPlate,
  uprights,
  wheelPlate,
} from './geometry'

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
