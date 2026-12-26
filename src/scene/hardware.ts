import { CylinderGeometry, LatheGeometry, Vector2, type BufferGeometry, type Shape, type Vector3 } from 'three'
import {
  X,
  Y,
  Z,
  cut,
  cylinder,
  disc,
  drill,
  extrude,
  extrudeAlong,
  merge,
  polygon,
  rectangle,
  vector,
  type Point2,
} from './primitives'

const SLOT_OUTLINE: Point2[] = [
  [-4, 0],
  [-4, 4.5],
  [-10, 4.5],
  [-10, 7],
  [-5, 12],
  [5, 12],
  [10, 7],
  [10, 4.5],
  [4, 4.5],
  [4, 0],
]

type ProfileHeight = 40 | 80 | 120 | 160

export function profile(height: ProfileHeight, length: number, hasFlatFaces = false) {
  const half = height / 2
  const coreCenters = Array.from({ length: height / 40 }, (_, i) => 20 - half + 40 * i)
  const slotCenters = hasFlatFaces ? [20 - half, half - 20] : coreCenters
  const slots = (origin: Point2, along: Point2, inward: Point2, centers: number[]) =>
    centers.flatMap((center) =>
      SLOT_OUTLINE.map(
        ([across, depth]): Point2 => [
          origin[0] + along[0] * (center + across) + inward[0] * depth,
          origin[1] + along[1] * (center + across) + inward[1] * depth,
        ],
      ),
    )
  const section = polygon([
    [-20, -half],
    ...slots([0, -half], [1, 0], [0, 1], [0]),
    [20, -half],
    ...slots([20, 0], [0, 1], [-1, 0], slotCenters),
    [20, half],
    ...slots([0, half], [-1, 0], [0, -1], [0]),
    [-20, half],
    ...slots([-20, 0], [0, -1], [1, 0], slotCenters),
  ])
  for (const y of coreCenters) drill(section, [0, y, 3.4])
  return extrude(section, length)
}

function reshapeX(geometry: BufferGeometry, reshape: (x: number, y: number) => number) {
  const positions = geometry.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    positions.setX(i, reshape(positions.getX(i), positions.getY(i)))
  }
  geometry.computeVertexNormals()
  return geometry
}

const bolt = (length: number, headRadius: number, headHeight: number) =>
  merge([
    cylinder(headRadius, headHeight, headHeight / 2, 20),
    cylinder(3.9, length, -length / 2, 12),
  ])

export const capBolt = (length: number) => bolt(length, 6.5, 8)

export const flatBolt = (length: number) =>
  merge([
    new CylinderGeometry(8, 3.9, 4.5, 20).translate(0, -2, 0),
    cylinder(3.9, length, -length / 2, 12),
  ])

export const revolve = (points: Point2[]) =>
  new LatheGeometry(
    points.map(([radius, y]) => new Vector2(radius, y)),
    24,
  )

const footLayer = (holeRadius: number, thickness: number, bottom: number) =>
  extrudeAlong(
    drill(polygon(rectangle(-19, -36, 19, 36)), [0, 0, holeRadius]),
    thickness,
    Z,
    X,
    vector(0, bottom, 0),
  )

const BRACKET_WALL_THICKNESS = 2.3

const bracketWall = (outline: Point2[], slot: Point2[], x: Vector3, y: Vector3) =>
  extrudeAlong(cut(polygon(outline), slot), BRACKET_WALL_THICKNESS, x, y)

const bracketRib = (z: number) =>
  extrude(
    polygon([
      [2.3, 2.3],
      [37.5, 2.3],
      [2.3, 37.5],
    ]),
    3,
  ).translate(0, 0, z)

const hexagon = (radius: number) =>
  polygon(
    Array.from({ length: 6 }, (_, corner): Point2 => {
      const angle = (corner * Math.PI) / 3
      return [radius * Math.cos(angle), radius * Math.sin(angle)]
    }),
  )

export const slotNut = reshapeX(
  extrudeAlong(
    drill(polygon(rectangle(-7, -6, 7, 6)), [0, 0, 4.1]),
    4.5,
    Z,
    X,
    vector(0, -4.5, 0),
  ),
  (x, y) => (y < -4 && Math.abs(x) > 5 ? Math.sign(x) * 5 : x),
)

export const rubberFoot = reshapeX(
  merge([footLayer(4.5, 10, -10), footLayer(8, 15, -25)]),
  (x, y) => (Math.abs(x) > 30 ? x * (1 + y / 90) : x),
)

export const ring = (radius: number, holeRadius: number, thickness: number) =>
  extrudeAlong(drill(disc(radius), [0, 0, holeRadius]), thickness, Z, X)

export const washer = ring(8, 4.3, 1.6)
export const lockWasher = ring(6.8, 4.3, 2)

export const bolt16 = capBolt(16)
export const bolt20 = bolt(20, 7, 5)
export const bolt25 = capBolt(25)

export const hexNut = (radius: number, holeRadius: number, height: number) =>
  extrudeAlong(drill(hexagon(radius), [0, 0, holeRadius]), height, Z, X)

export const lockNut = hexNut(7.5, 4.1, 8)
export const flangeNut = merge([ring(9, 4.1, 1.5), hexNut(7.5, 4.1, 8)])

export const cornerBracket = merge([
  bracketWall(rectangle(0, -20, 37.5, 20), rectangle(14, -4.5, 26, 4.5), Y, Z),
  bracketWall(rectangle(-20, 2.3, 20, 37.5), rectangle(-4.5, 14, 4.5, 26), Z, X),
  bracketRib(-18.5),
  bracketRib(18.5),
])

export const cornerBracketCap = extrude(
  polygon([
    [40.4, 0],
    [45, 0],
    [45, 3],
    [3, 45],
    [0, 45],
    [0, 40.4],
  ]),
  39.6,
)

export const tallBracket = (height: number, size: number, wall: number, middle: Shape) =>
  merge([
    extrude(
      polygon([
        [0, 0],
        [size, 0],
        [size, wall],
        [wall, wall],
        [wall, size],
        [0, size],
      ]),
      height,
    ),
    extrude(middle, height - 80),
  ])
