import {
  DirectionalLight,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
  type BufferGeometry,
  type WebGLRendererParameters,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { Finish, Guide } from './guide'

export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

/** The angle every finished Assembly is shown from, in radians. */
export const SHOWCASE_VIEW = { azimuth: -0.62, elevation: 0.42 }

const EDGE_ANGLE = 35

const material = (color: string, roughness: number, metalness: number) =>
  new MeshStandardMaterial({
    color,
    roughness,
    metalness,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })

export const FINISH_MATERIALS: Record<Finish, MeshStandardMaterial> = {
  profile: material('#4b4e52', 0.45, 0.4),
  plate: material('#575a5e', 0.5, 0.3),
  cap: material('#2c2d2f', 0.8, 0),
  strip: material('#a3262a', 0.55, 0),
  steel: material('#aab0b6', 0.3, 0.9),
}
export const CURRENT_MATERIAL = material('#ffc800', 0.5, 0)
const EDGE_MATERIAL = new LineBasicMaterial({ color: '#0b0c0d', transparent: true, opacity: 0.55 })

export function finishOf({ finishes }: Guide, partNumber: string): Finish {
  const match = Object.entries(finishes).find(([, pattern]) => pattern.test(partNumber))
  return (match?.[0] as Finish | undefined) ?? 'steel'
}

export function createPartMesh(
  geometry: BufferGeometry,
  finish: Finish,
  edges = edgesOf(geometry),
) {
  const mesh = new Mesh<BufferGeometry, MeshStandardMaterial>(geometry, FINISH_MATERIALS[finish])
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.add(new LineSegments(edges, EDGE_MATERIAL))
  return mesh
}

export const edgesOf = (geometry: BufferGeometry) => new EdgesGeometry(geometry, EDGE_ANGLE)

export function createRenderer(options: WebGLRendererParameters = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, ...options })
  renderer.toneMapping = NeutralToneMapping
  renderer.setPixelRatio(Math.min(devicePixelRatio * 1.25, 2))
  return renderer
}

export function createLitScene(renderer: WebGLRenderer) {
  const scene = new Scene()
  const generator = new PMREMGenerator(renderer)
  scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.75
  generator.dispose()
  return scene
}

/** A lit scene with a sun and a floor that catches its shadow. */
export function createStudio(renderer: WebGLRenderer) {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = createLitScene(renderer)

  const sun = new DirectionalLight('#ffffff', 2.6)
  sun.position.set(-300, 2600, 1500)
  sun.target.position.set(650, 0, 0)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 3
  sun.shadow.radius = 7
  Object.assign(sun.shadow.camera, {
    left: -1500,
    right: 1500,
    top: 1500,
    bottom: -1500,
    near: 100,
    far: 6000,
  })

  const floor = new Mesh(
    new PlaneGeometry(9000, 9000),
    new ShadowMaterial({ opacity: 0.2, depthWrite: false }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(sun, sun.target, floor)
  return { scene, floor }
}
