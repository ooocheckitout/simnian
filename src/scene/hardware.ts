import { CylinderGeometry, LatheGeometry, Vector2, type BufferGeometry, type Shape, type Vector3 } from 'three'
import {
  X,
  Y,
  Z,
  cut,
  cylinder,
  disc,
  countersink,
  drill,
  extrude,
  extrudeAlong,
  extrudeLayers,
  hole,
  merge,
  negate,
  orient,
  plate,
  polygon,
  rectangle,
  vector,
  type Point2,
} from './primitives'

const SLOT_DEPTH = 14
const SLOT_HALF_WIDTH = 4

const SLOT_OUTLINE: Point2[] = [
  [-4, 0],
  [-4, 4.5],
  [-10, 4.5],
  [-10, 7],
  [-4, SLOT_DEPTH],
  [4, SLOT_DEPTH],
  [10, 7],
  [10, 4.5],
  [4, 4.5],
  [4, 0],
]

type ProfileHeight = 40 | 80 | 120 | 160

function profileOutline(height: ProfileHeight, hasFlatFaces: boolean) {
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
  const outline: Point2[] = [
    [-20, -half],
    ...slots([0, -half], [1, 0], [0, 1], [0]),
    [20, -half],
    ...slots([20, 0], [0, 1], [-1, 0], slotCenters),
    [20, half],
    ...slots([0, half], [-1, 0], [0, -1], [0]),
    [-20, half],
    ...slots([-20, 0], [0, -1], [1, 0], slotCenters),
  ]
  return { outline, coreCenters, slotCenters }
}

const CORE_RADIUS = 3.4

export function profile(height: ProfileHeight, length: number, hasFlatFaces = false) {
  const { outline, coreCenters } = profileOutline(height, hasFlatFaces)
  const section = polygon(outline)
  for (const y of coreCenters) drill(section, [0, y, CORE_RADIUS])
  return extrude(section, length)
}

const COUNTERBORE_RADIUS = 9
const BOLT_HOLE_RADIUS = 4.4
const SLIT = 0.005

/**
 * A profile with bolt holes through every slot of its X faces, counterbored to the slot floor
 * on one of them. The section is split along the middle of those slots,
 * so each hole is a place where the pieces stand apart.
 */
export function drilledProfile(
  height: ProfileHeight,
  length: number,
  hasFlatFaces: boolean,
  headFace: 1 | -1,
  holesAt: number[],
) {
  const { outline, coreCenters, slotCenters } = profileOutline(height, hasFlatFaces)
  const floorX = 20 - SLOT_DEPTH
  /** From one slot floor to the other, around the core hole. */
  const cutLine = (center: number, side: 1 | -1) => [
    [side * floorX, center - side * SLIT] as Point2,
    ...Array.from({ length: 9 }, (_, i): Point2 => {
      const angle = (i * Math.PI) / 8
      const y = Math.max(SLIT, CORE_RADIUS * Math.sin(angle))
      return [side * CORE_RADIUS * Math.cos(angle), center - side * y]
    }),
    [-side * floorX, center - side * SLIT] as Point2,
  ]
  const pieces = [-Infinity, ...slotCenters].map((below, i) => {
    const above = slotCenters[i] ?? Infinity
    const points = outline.filter(([, y]) => y > below && y < above)
    const isRight = points.map(([x]) => x > 0)
    const upTo = above < Infinity ? isRight.lastIndexOf(true) + 1 : points.length
    const piece = polygon([
      ...points.slice(0, upTo),
      ...(above < Infinity ? cutLine(above, 1) : []),
      ...points.slice(upTo),
      ...(below > -Infinity ? cutLine(below, -1) : []),
    ])
    for (const y of coreCenters) if (y > below && y < above) drill(piece, [0, y, CORE_RADIUS])
    return piece
  })

  const lipEnd = Math.sqrt(COUNTERBORE_RADIUS ** 2 - SLOT_HALF_WIDTH ** 2)
  const samples = [lipEnd, 7.4, 6.4, 5.4, BOLT_HOLE_RADIUS, 3.9, 3.1, 1.7]
  const around = [...samples.map((distance) => -distance), 0, ...[...samples].reverse()]
  const heights = [
    -length / 2,
    ...[...holesAt].sort((a, b) => a - b).flatMap((at) => around.map((offset) => at + offset)),
    length / 2,
  ]
  const place = (x: number, y: number, layer: number): Point2 => {
    const center = slotCenters.find((candidate) => Math.abs(y - candidate) < 5)
    if (center === undefined) return [x, y]
    const away = Math.min(...holesAt.map((at) => Math.abs(heights[layer]! - at)))
    const halfWidth = (radius: number) => Math.sqrt(Math.max(0, radius ** 2 - away ** 2))
    const across = Math.abs(y - center)
    const isSlotEdge = Math.abs(across - SLOT_HALF_WIDTH) < 0.01
    if (isSlotEdge && Math.sign(x) !== headFace) return [x, y]
    const opening = halfWidth(isSlotEdge ? COUNTERBORE_RADIUS : BOLT_HOLE_RADIUS)
    return [x, center + Math.sign(y - center) * Math.max(across, opening)]
  }
  return merge(pieces.map((piece) => extrudeLayers(piece, heights, place)))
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

export const BRACKET_WALL = 2.3
/** Thick enough for the head of `flatBolt`. */
export const SUNK_BRACKET_WALL = 4.5

const bracketWall = (outline: Point2[], slot: Point2[], x: Vector3, y: Vector3) =>
  extrudeAlong(cut(polygon(outline), slot), BRACKET_WALL, x, y)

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

export const sunkCornerBracket = merge([
  orient(
    plate(polygon(rectangle(0, -20, 37.5, 20)), SUNK_BRACKET_WALL, [countersink(20, 0, 1)]),
    Y,
    Z,
    vector(SUNK_BRACKET_WALL / 2, 0, 0),
  ),
  orient(
    plate(polygon(rectangle(-20, SUNK_BRACKET_WALL, 20, 37.5)), SUNK_BRACKET_WALL, [
      countersink(0, 20, 1),
    ]),
    Z,
    X,
    vector(0, SUNK_BRACKET_WALL / 2, 0),
  ),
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

interface TallBracket {
  height: number
  size: number
  wall: number
  middle: Shape
  /** Distance of the bolts from the corner, along X and along Y. */
  bolts: [alongX: number, alongY: number]
  isSunk?: boolean
}

export function tallBracket({ height, size, wall, middle, bolts, isSunk }: TallBracket) {
  const end = height / 2
  const bore = (x: number, y: number) => (isSunk ? countersink(x, y, 1) : hole(x, y))
  const side = (from: number, along: number) =>
    plate(polygon(rectangle(from, -end, size, end)), wall, [
      bore(along, 20 - end),
      bore(along, end - 20),
    ])
  return merge([
    orient(side(0, bolts[0]), X, negate(Z), vector(0, wall / 2, 0)),
    orient(side(wall, bolts[1]), Y, Z, vector(wall / 2, 0, 0)),
    extrude(middle, height - 80),
  ])
}
