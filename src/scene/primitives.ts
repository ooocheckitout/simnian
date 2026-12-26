import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Matrix4,
  Path,
  Quaternion,
  Shape,
  Vector2,
  Vector3,
  type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point2 = [x: number, y: number]
export type Hole = [x: number, y: number, radius: number]

export const X = new Vector3(1, 0, 0)
export const Y = new Vector3(0, 1, 0)
export const Z = new Vector3(0, 0, 1)

export const vector = (x: number, y: number, z: number) => new Vector3(x, y, z)
export const negate = (direction: Vector3) => direction.clone().negate()
export const scale = (direction: Vector3, distance: number) =>
  direction.clone().multiplyScalar(distance)
export const move = (point: Vector3, direction: Vector3, distance: number) =>
  point.clone().addScaledVector(direction, distance)

const basis = (x: Vector3, y: Vector3) =>
  new Matrix4().makeBasis(x, y, x.clone().cross(y))
export const rotationFromAxes = (x: Vector3, y: Vector3) =>
  new Quaternion().setFromRotationMatrix(basis(x, y))
export const rotationFromUp = (direction: Vector3) =>
  new Quaternion().setFromUnitVectors(Y, direction)

const toVectors = (points: Point2[]) => points.map(([x, y]) => new Vector2(x, y))

export const polygon = (points: Point2[]) => new Shape(toVectors(points))
export const rectangle = (x0: number, y0: number, x1: number, y1: number): Point2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]
export const disc = (radius: number) => new Shape().absarc(0, 0, radius, 0, Math.PI * 2, false)

export function cut(shape: Shape, points: Point2[]) {
  shape.holes.push(new Path(toVectors(points)))
  return shape
}

export function drill(shape: Shape, ...holes: Hole[]) {
  for (const [x, y, radius] of holes) {
    shape.holes.push(new Path().absarc(x, y, radius, 0, Math.PI * 2, true))
  }
  return shape
}

const extrudeForward = (shape: Shape, depth: number) =>
  new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 })

export const extrude = (shape: Shape, depth: number) =>
  extrudeForward(shape, depth).translate(0, 0, -depth / 2)

export const extrudeAlong = (
  shape: Shape,
  depth: number,
  x: Vector3,
  y: Vector3,
  origin = vector(0, 0, 0),
) => extrudeForward(shape, depth).applyMatrix4(basis(x, y).setPosition(origin))

export const box = (width: number, height: number, depth: number) =>
  new BoxGeometry(width, height, depth)

export const cylinder = (radius: number, height: number, y: number, segments: number) =>
  new CylinderGeometry(radius, radius, height, segments).translate(0, y, 0)

export const merge = (geometries: BufferGeometry[]) =>
  mergeGeometries(
    geometries.map((geometry) => (geometry.index ? geometry.toNonIndexed() : geometry)),
  )
