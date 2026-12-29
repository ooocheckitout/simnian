// Draws the picture sheets of one Assembly as download links: /pictures.html?id=<assembly id>
import { Box3, DirectionalLight, OrthographicCamera, Vector3 } from 'three'
import { assemblies, findAssembly } from '../assemblies'
import { BUILD_SHEET, PARTS_COLUMNS, STEPS_COLUMNS } from '../assemblies/pictures'
import { AssemblyModel, turnAngle } from '../scene/AssemblyModel'
import { stepAim } from '../scene/BuildScene'
import { OrbitCamera } from '../scene/OrbitCamera'
import { SHOWCASE_VIEW } from '../scene/settings'
import { createLitScene, createPartMesh, createRenderer, createStudio, finishOf } from '../scene/studio'

const COVER_PROGRESS = Number(new URLSearchParams(location.search).get('cover') ?? 0.7)

const canvas = document.querySelector<HTMLCanvasElement>('#stage')!
const renderer = createRenderer({ canvas })

function addDownload(name: string, blob: Blob) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.textContent = `Download ${name}`
  link.style.cssText = 'display: block; margin-top: 24px'
  document.body.append(link)
  if (!blob.type.startsWith('image')) return
  const image = new Image()
  image.src = link.href
  image.style.width = '100%'
  document.body.append(image)
}

/** Draws one picture after another and puts them in a grid. */
async function drawSheet(
  name: string,
  [width, height]: [number, number],
  columns: number,
  count: number,
  draw: (index: number) => void,
  background?: string,
) {
  const sheet = document.createElement('canvas')
  sheet.width = width * columns
  sheet.height = height * Math.ceil(count / columns)
  const context = sheet.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  if (background) {
    context.fillStyle = background
    context.fillRect(0, 0, sheet.width, sheet.height)
  }
  for (let index = 0; index < count; index++) {
    draw(index)
    const x = (index % columns) * width
    context.drawImage(canvas, x, Math.floor(index / columns) * height, width, height)
  }
  const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/webp', 0.86))
  addDownload(name, blob!)
}

function resize(width: number, height: number) {
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  renderer.setSize(width, height, false)
}

async function drawAssembly(model: AssemblyModel) {
  const { assembly, finishedBox } = model
  const { scene, floor } = createStudio(renderer)
  const orbit = new OrbitCamera(canvas)
  scene.add(model.pivot)

  resize(640, 480)
  orbit.resize(640, 480, { left: 0, right: 0, top: 20, bottom: 20 })
  orbit.aimAt({ box: finishedBox, ...SHOWCASE_VIEW })
  orbit.jump()
  const { columns, count } = BUILD_SHEET
  await drawSheet('build.webp', [640, 480], columns, count, (index) => {
    model.poseBuild(index === count - 1 ? 1 : (index + 0.7) / (count - 0.5))
    floor.position.y = model.lowestPoint() - 1
    renderer.render(scene, orbit.camera)
  })

  // Search results and shared links show this one, so it holds a Part on its way in.
  resize(1200, 900)
  orbit.resize(1200, 900, { left: 0, right: 0, top: 60, bottom: 60 })
  orbit.aimAt({ box: finishedBox, ...SHOWCASE_VIEW })
  orbit.jump()
  const drawCover = () => {
    model.poseBuild(COVER_PROGRESS)
    floor.position.y = model.lowestPoint() - 1
    renderer.render(scene, orbit.camera)
  }
  await drawSheet(`${assembly.id}.webp`, [1200, 900], 1, 1, drawCover, '#e9ebed')

  resize(400, 300)
  orbit.resize(400, 300, { left: 0, right: 0, top: 16, bottom: 16 })
  await drawSheet('steps.webp', [400, 300], STEPS_COLUMNS, assembly.steps.length, (index) => {
    const stepNumber = index + 1
    model.pivot.rotation.x = turnAngle(model.step(stepNumber))
    model.poseStep(stepNumber, 1)
    orbit.aimAt(stepAim(model, stepNumber, [1]))
    orbit.jump()
    floor.position.y = model.lowestPoint() - 1
    renderer.render(scene, orbit.camera)
  })
  orbit.dispose()
}

async function drawParts({ assembly, parts }: AssemblyModel) {
  const kinds = [...new Map(parts.map((part) => [part.partNumber, part])).values()]
  const scene = createLitScene(renderer)
  const sun = new DirectionalLight('#ffffff', 2.4)
  sun.position.set(-3, 8, 6)
  scene.add(sun)
  const camera = new OrthographicCamera(-1, 1, 1, -1, -9000, 9000)
  camera.position.set(-0.6, 0.55, 0.9)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()

  resize(480, 360)
  await drawSheet('parts.webp', [240, 180], PARTS_COLUMNS, kinds.length, (index) => {
    const { geometry, partNumber } = kinds[index]!
    const mesh = createPartMesh(geometry, finishOf(assembly, partNumber))
    const size = geometry.boundingBox!.getSize(new Vector3())
    if (size.z > size.x * 1.6) mesh.rotation.y = Math.PI / 2
    scene.add(mesh)
    mesh.updateMatrixWorld()

    const seen = new Box3()
    const corner = new Vector3()
    const positions = geometry.getAttribute('position')
    for (let at = 0; at < positions.count; at++) {
      corner.fromBufferAttribute(positions, at).applyMatrix4(mesh.matrixWorld)
      seen.expandByPoint(corner.applyMatrix4(camera.matrixWorldInverse))
    }
    const center = seen.getCenter(new Vector3())
    const extent = seen.getSize(new Vector3())
    const halfHeight = Math.max(extent.y, extent.x * 0.75) * 0.54
    camera.left = center.x - (halfHeight * 4) / 3
    camera.right = center.x + (halfHeight * 4) / 3
    camera.top = center.y + halfHeight
    camera.bottom = center.y - halfHeight
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
    scene.remove(mesh)
  })
  const partNumbers = JSON.stringify(kinds.map(({ partNumber }) => partNumber))
  addDownload('parts.json', new Blob([partNumbers], { type: 'application/json' }))
}

const assembly = findAssembly(new URLSearchParams(location.search).get('id') ?? '')
if (assembly) {
  const model = await AssemblyModel.load(assembly)
  await drawAssembly(model)
  await drawParts(model)
} else {
  document.body.append(`Add ?id= and one of: ${assemblies.map(({ id }) => id).join(', ')}`)
}
