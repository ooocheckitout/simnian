import { Quaternion } from 'three'
import { capBolt, flangeNut, flatBolt } from '../../scene/hardware'
import {
  X,
  Y,
  Z,
  move,
  negate,
  rotationFromUp,
  scale,
  vector,
} from '../../scene/primitives'
import {
  ALONG_X,
  LYING_ACROSS,
  SIDES,
  STANDING,
  bracket,
  fasten,
  inwardFrom,
  nut,
  outwardFrom,
  part,
  type BracketKit,
  type Layer,
  type Side,
} from '../parts'
import { Phase } from '../phases'
import type { Part } from '../types'
import {
  crossBeam,
  foot,
  frontTrayProfile,
  longRail,
  pedalBracket,
  postEndCap,
  postPlate,
  railEndCap,
  rearTrayProfile,
  seatRail,
  seatRailEndCap,
  shifterBracket,
  shifterPlate,
  sideArm,
  sidePost,
  upright,
  uprightEndCap,
  uprightPlate,
  wheelDeck,
} from './geometry'

const NUT = 'T-Nut'
const BOLT: Layer[] = [['8 X 16', capBolt(16)]]
const LONG_BOLT: Layer[] = [['8 X 20', capBolt(20)]]
const COUNTERSUNK: Layer[] = [['Countersunk', flatBolt(16)]]
const SMALL_BOLT: Layer[] = [['6 X 16', capBolt(16).scale(0.75, 1, 0.75)]]
const smallNut = flangeNut.clone().scale(0.75, 0.75, 0.75)
const BRACKET_KIT: BracketKit = { bracket: 'Bracket', nut: NUT, layers: BOLT }

const DOWN = negate(Y)
const SEATWARD = negate(X)
const RAIL_LENGTH = 1370
const CROSS_BEAM_X = 480
const UPRIGHT_X = 980
const POST_X = 100
const SIDE_MOUNT_Z = 320
const ARM_Y = 360

function frameParts(): Part[] {
  return [
    part('2', 5, crossBeam, vector(20, 80, 0)),
    part('2', 5, crossBeam, vector(CROSS_BEAM_X, 80, 0)),
    ...SIDES.flatMap((side) => [
      part('1', 5, longRail, vector(RAIL_LENGTH / 2, 80, side * 270), { rotation: ALONG_X }),
      ...[
        { x: 40, facing: X },
        { x: CROSS_BEAM_X - 20, facing: SEATWARD },
      ].flatMap(({ x, facing }) =>
        [20, 140].flatMap((y) =>
          bracket(BRACKET_KIT, {
            corner: vector(x, y, side * 250),
            firstNormal: facing,
            secondNormal: inwardFrom(side),
            page: 5,
            dockPage: 5,
          }),
        ),
      ),
      part('13', 8.2, railEndCap, vector(-1.5, 80, side * 270), {
        approach: vector(-90, 0, 0),
        phase: Phase.EndCaps,
      }),
      part('13', 8.2, railEndCap, vector(RAIL_LENGTH + 1.5, 80, side * 270), {
        approach: vector(90, 0, 0),
        phase: Phase.EndCaps,
      }),
      ...[60, 700, 1310].flatMap((x) => [
        nut(NUT, 8.2, vector(x, 0, side * 270), DOWN, X),
        part('14', 8.2, foot, vector(x, 0, side * 270), {
          approach: vector(0, -100, 0),
          phase: Phase.Main,
        }),
      ]),
    ]),
  ]
}

function seatRailParts(side: Side): Part[] {
  const z = side * 200
  const subassembly = { dockPage: 6.2, parkOffset: vector(0, 200, 0) }
  return [
    part('6', 6.1, seatRail, vector(250, 180, z), { rotation: ALONG_X, subassembly }),
    ...[20, CROSS_BEAM_X].flatMap((x) =>
      bracket(BRACKET_KIT, {
        corner: vector(x, 160, side * 180),
        firstNormal: inwardFrom(side),
        secondNormal: Y,
        page: 6.1,
        dockPage: 6.2,
        subassembly,
        firstSlot: X,
      }),
    ),
    part('11', 8.2, seatRailEndCap, vector(-1.5, 180, z), {
      approach: vector(-90, 0, 0),
      phase: Phase.EndCaps,
    }),
    part('11', 8.2, seatRailEndCap, vector(501.5, 180, z), {
      approach: vector(90, 0, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function uprightParts(side: Side): Part[] {
  const outward = outwardFrom(side)
  const inward = inwardFrom(side)
  const z = side * SIDE_MOUNT_Z
  const subassembly = { dockPage: 7.2, parkOffset: scale(outward, 240) }
  return [
    part('3', 7.1, upright, vector(UPRIGHT_X, 390, z), { rotation: STANDING, subassembly }),
    part('7', 7.1, uprightPlate, vector(UPRIGHT_X, 80, side * 295), {
      approach: scale(inward, 90),
      subassembly,
      phase: Phase.Main,
    }),
    ...[40, 120].flatMap((y) =>
      [-40, 40].flatMap((offset) => [
        nut(NUT, 7.1, vector(UPRIGHT_X + offset, y, side * 300), inward, Y, subassembly),
        ...fasten(
          7.1,
          vector(UPRIGHT_X + offset, y, side * 290),
          inward,
          COUNTERSUNK,
          subassembly,
        ),
      ]),
    ),
    ...[20, 140].flatMap((y) =>
      [-82, 82].flatMap((offset) => [
        nut(NUT, 7.2, vector(UPRIGHT_X + offset, y, side * 290), outward, X),
        ...fasten(7.2, vector(UPRIGHT_X + offset, y, side * 300), outward, COUNTERSUNK),
      ]),
    ),
    part('12', 8.2, uprightEndCap, vector(UPRIGHT_X, 781.5, z), {
      approach: vector(0, 90, 0),
      phase: Phase.EndCaps,
    }),
    part('12', 8.2, uprightEndCap, vector(UPRIGHT_X, -1.5, z), {
      approach: vector(0, -90, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function sideSupportParts(): Part[] {
  const subassembly = { dockPage: 8.1, parkOffset: vector(0, 0, 240) }
  const postFront = POST_X + 20
  const uprightRear = UPRIGHT_X - 60
  const inward = negate(Z)
  return [
    part('4', 7.3, sideArm, vector((postFront + uprightRear) / 2, ARM_Y, SIDE_MOUNT_Z), {
      rotation: ALONG_X,
      subassembly,
    }),
    part('5', 7.3, sidePost, vector(POST_X, 280, SIDE_MOUNT_Z), {
      rotation: STANDING,
      subassembly,
    }),
    ...[Y, DOWN].flatMap((facing) => {
      const face = ARM_Y + facing.y * 40
      return [
        ...bracket(BRACKET_KIT, {
          corner: vector(postFront, face, SIDE_MOUNT_Z),
          firstNormal: facing,
          secondNormal: X,
          page: 7.3,
          dockPage: 7.3,
          subassembly,
        }).map((piece) => ({ ...piece, subassembly })),
        ...bracket(BRACKET_KIT, {
          corner: vector(uprightRear, face, SIDE_MOUNT_Z),
          firstNormal: facing,
          secondNormal: SEATWARD,
          page: 7.3,
          dockPage: 8.1,
          subassembly,
        }),
      ]
    }),
    part('8', 7.3, postPlate, vector(POST_X, 140, 295), {
      approach: vector(0, 0, -80),
      subassembly,
      phase: Phase.Main,
    }),
    nut(NUT, 7.3, vector(POST_X, 140, 300), inward, Y, subassembly),
    ...fasten(7.3, vector(POST_X, 140, 290), inward, COUNTERSUNK, subassembly),
    part('10', 7.3, shifterBracket, vector(0, 0, 343), {
      approach: vector(0, 0, 80),
      subassembly,
      phase: Phase.Main,
    }),
    ...[
      { x: 463, y: ARM_Y + 20 },
      { x: 560, y: ARM_Y - 20 },
    ].flatMap(({ x, y }) => [
      nut(NUT, 7.3, vector(x, y, 340), Z, X, subassembly),
      ...fasten(7.3, vector(x, y, 346), Z, LONG_BOLT, subassembly),
    ]),
    ...[-42, 42].flatMap((offset) => [
      nut(NUT, 8.1, vector(POST_X + offset, 140, 290), Z, X),
      ...fasten(8.1, vector(POST_X + offset, 140, 300), Z, COUNTERSUNK),
    ]),
    part('9', 8.1, shifterPlate, vector(0, 0, 0), {
      approach: vector(0, 120, 60),
      subassembly,
      phase: Phase.Main,
    }),
    ...[415, 585].flatMap((x) => [
      ...fasten(8.1, vector(x, 422, 351), Z, SMALL_BOLT),
      part('6M nut', 8.1, smallNut, vector(x, 422, 340), {
        approach: vector(0, 0, -70),
        rotation: rotationFromUp(inward),
        phase: Phase.LockNuts,
      }),
    ]),
    part('11', 8.2, postEndCap, vector(POST_X, 441.5, SIDE_MOUNT_Z), {
      approach: vector(0, 80, 0),
      phase: Phase.EndCaps,
    }),
    part('11', 8.2, postEndCap, vector(POST_X, 118.5, SIDE_MOUNT_Z), {
      approach: vector(0, -60, 0),
      phase: Phase.EndCaps,
    }),
  ]
}

function wheelDeckParts(): Part[] {
  const height = 720
  return [
    part('Wheel deck', 9, wheelDeck, vector(UPRIGHT_X, height, 0), {
      approach: vector(0, 260, 0),
      phase: Phase.Main,
    }),
    ...SIDES.flatMap((side) =>
      [
        { offset: -40, y: height - 20 },
        { offset: 40, y: height - 65 },
      ].flatMap(({ offset, y }) => [
        nut(NUT, 9, vector(UPRIGHT_X + offset, y, side * 300), inwardFrom(side), Y),
        ...fasten(9, vector(UPRIGHT_X + offset, y, side * 294), inwardFrom(side), BOLT),
      ]),
    ),
  ]
}

const TRAY_TILT = Math.atan2(78, 326)
const TILTED = new Quaternion().setFromAxisAngle(Z, TRAY_TILT)
const TRAY_FORWARD = X.clone().applyQuaternion(TILTED)
const TRAY_UP = Y.clone().applyQuaternion(TILTED)

const onTray = (forward: number, z: number) =>
  move(move(vector(1012, 212, 0), TRAY_FORWARD, forward), TRAY_UP, -22).setZ(z)

function pedalTrayParts(): Part[] {
  const lying = {
    approach: vector(0, 200, 0),
    rotation: TILTED.clone().multiply(LYING_ACROSS),
    phase: Phase.Main,
  }
  return [
    part('Tray profile', 10.2, rearTrayProfile, onTray(65, 0), lying),
    part('Tray profile', 10.2, frontTrayProfile, onTray(240, 0), lying),
    ...SIDES.flatMap((side) => {
      const inward = inwardFrom(side)
      return [
        part('Side bracket', 10.1, pedalBracket, vector(0, 0, side * 246), {
          approach: scale(inward, 120),
          phase: Phase.Main,
        }),
        ...[1135, 1210].flatMap((x) =>
          [60, 140].flatMap((y) => [
            nut(NUT, 10.1, vector(x, y, side * 250), inward, X),
            ...fasten(10.1, vector(x, y, side * 242), inward, BOLT),
          ]),
        ),
        ...[45, 85, 180, 220, 260, 300].flatMap((forward) =>
          fasten(10.2, onTray(forward, side * 250), outwardFrom(side), COUNTERSUNK),
        ),
      ]
    }),
  ]
}

export const buildModel = (): Part[] => [
  ...frameParts(),
  ...SIDES.flatMap(seatRailParts),
  ...SIDES.flatMap(uprightParts),
  ...sideSupportParts(),
  ...wheelDeckParts(),
  ...pedalTrayParts(),
]
