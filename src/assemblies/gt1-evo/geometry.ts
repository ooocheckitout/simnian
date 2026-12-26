import { profile } from '../../scene/hardware'
import {
  Y,
  Z,
  box,
  cut,
  drill,
  extrude,
  extrudeAlong,
  merge,
  polygon,
  rectangle,
  vector,
  type Hole,
} from '../../scene/primitives'

export const longRail = profile(80, 1350)
export const upright = profile(80, 580)
export const crossBar = profile(80, 500)
export const shifterArm = profile(80, 400)
export const pedalPost = profile(80, 200)
export const seatRail = profile(40, 500)

export const railEndCap = box(5, 80, 40)
export const seatRailEndCap = box(5, 40, 40)
export const postEndCap = box(80, 5, 40)

const PLATE_THICKNESS = 4

export function wheelDeck() {
  const mountingHoles = [625, 670, 715, 760].flatMap((x) =>
    [-100, -60, -25, 25, 60, 100].map((z): Hole => [x, z, 4.5]),
  )
  const top = drill(polygon(rectangle(590, -150, 832, 150)), ...mountingHoles)
  const arm = drill(
    polygon([
      [590, 672],
      [590, 652],
      [785, 588],
      [830, 588],
      [830, 672],
    ]),
    [802, 605, 4.5],
    [802, 642, 4.5],
  )
  return merge([
    extrude(top, PLATE_THICKNESS)
      .rotateX(Math.PI / 2)
      .translate(0, 674, 0),
    extrude(arm, PLATE_THICKNESS).translate(0, 0, 148),
    extrude(arm, PLATE_THICKNESS).translate(0, 0, -148),
  ])
}

export function pivotPlate(side: 1 | -1) {
  const plate = cut(
    drill(polygon(rectangle(780, 584, 836, 664)), [802, 642, 4.5]),
    rectangle(794, 600.5, 811, 609.5),
  )
  const flangeStart = side === 1 ? 150 : -200
  const flange = drill(
    polygon(rectangle(584, flangeStart, 664, flangeStart + 50)),
    [600, side * 182, 4.5],
    [640, side * 182, 4.5],
  )
  return merge([
    extrude(plate, PLATE_THICKNESS).translate(0, 0, side * 152),
    extrudeAlong(flange, PLATE_THICKNESS, Y, Z, vector(836, 0, 0)),
  ])
}

export function pedalDeck() {
  const top = polygon(rectangle(-45, -243, 435, 243))
  for (const x of [300, 330, 360, 400]) {
    for (const z of [-205, -100, 5, 110]) cut(top, rectangle(x - 4, z, x + 4, z + 92))
  }
  const side = polygon([
    [-45, -18],
    [-10, -22],
    [435, -22],
    [435, 32],
    [-45, 32],
  ])
  cut(side, rectangle(-20, -5, 110, 5))
  cut(side, rectangle(140, -5, 260, 5))
  cut(side, rectangle(290, -5, 415, 5))
  return merge([
    extrude(top, PLATE_THICKNESS)
      .rotateX(Math.PI / 2)
      .translate(0, 32, 0),
    extrude(side, PLATE_THICKNESS).translate(0, 0, 245),
    extrude(side, PLATE_THICKNESS).translate(0, 0, -245),
  ]).rotateZ(Math.atan2(70, 390))
}
