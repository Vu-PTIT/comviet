import * as T from 'three'

export const tau = Math.PI * 2
export const circle = (angle: number, radius: number) =>
  [Math.cos(angle) * radius, Math.sin(angle) * radius] as const
export type Point = [number, number, number]
const globe = new T.SphereGeometry(1, 10, 7)
const crumb = new T.SphereGeometry(1, 6, 4)
const disc = new T.CylinderGeometry(1, 1, 1, 24)
const cuboid = new T.BoxGeometry(1, 1, 1, 3, 3, 3)
// Round the eight corners while keeping broad, flat cut surfaces.
const cubePosition = cuboid.attributes.position
for (let i = 0; i < cubePosition.count; i++) {
  const v = new T.Vector3().fromBufferAttribute(cubePosition, i)
  const core = v.clone().clampScalar(-0.38, 0.38)
  v.sub(core).setLength(0.12).add(core)
  cubePosition.setXYZ(i, v.x, v.y, v.z)
}
cuboid.computeVertexNormals()
const tint = new T.Color()
const vertex = new T.Vector3()
const normal = new T.Vector3()
const normalMatrix = new T.Matrix3()
const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, side: T.DoubleSide })
const shadowMaterial = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
})
const shadow = new T.RingGeometry(0.01, 1.12, 40, 12)
shadow.rotateX(-Math.PI / 2)
const alpha = []
for (let i = 0; i < shadow.attributes.position.count; i++) {
  const r = vertex.fromBufferAttribute(shadow.attributes.position, i).length()
  alpha.push(0.075, 0.029, 0.013, 0.44 * Math.max(0, 1 - Math.pow(r / 1.12, 4)) ** 2)
}
shadow.setAttribute('color', new T.Float32BufferAttribute(alpha, 4))

/** Collect the little pieces into one indexed mesh with baked colour and occlusion. */
export class Kitchen {
  private points: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private faces: number[] = []
  private placement = new T.Matrix4()
  private seed: number
  constructor(id: number) {
    this.seed = 1039 + id * 203
  }
  random() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  vary(range = 1) {
    return (this.random() - 0.5) * 2 * range
  }
  at(x: number, y: number, z: number, yaw: number, draw: () => void, tilt = 0, roll = 0, scale = 1) {
    const saved = this.placement
    const local = new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt, -yaw, roll, 'YXZ'))
    local.setPosition(x, y, z).scale(new T.Vector3(scale, scale, scale))
    this.placement = saved.clone().multiply(local)
    draw()
    this.placement = saved
  }
  private add(g: T.BufferGeometry, color: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, yaw = 0) {
    const m = new T.Matrix4().makeRotationY(-yaw)
    m.setPosition(x, y, z)
      .scale(new T.Vector3(sx, sy, sz))
      .premultiply(this.placement)
    normalMatrix.getNormalMatrix(m)
    const offset = this.points.length / 3
    tint.setHex(color).multiplyScalar(1 + this.vary(0.035))
    for (let i = 0; i < g.attributes.position.count; i++) {
      vertex.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m)
      normal.fromBufferAttribute(g.attributes.normal, i).applyNormalMatrix(normalMatrix)
      this.points.push(vertex.x, vertex.y, vertex.z)
      this.normals.push(normal.x, normal.y, normal.z)
      const light = 0.87 + 0.13 * normal.y + this.vary(0.035)
      this.colors.push(tint.r * light, tint.g * light, tint.b * light)
    }
    if (g.index) for (const n of g.index.array) this.faces.push(offset + n)
    else for (let i = 0; i < g.attributes.position.count; i++) this.faces.push(offset + i)
  }
  oval(c: number, x: number, y: number, z: number, a: number, b = a, d = a, angle = 0) {
    this.add(Math.max(a, b, d) < 0.08 ? crumb : globe, c, x, y, z, a, b, d, angle)
  }
  chunk(c: number, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) {
    this.add(cuboid, c, x, y, z, w, h, d, angle)
  }
  disk(c: number, x: number, y: number, z: number, r: number, h: number, d = r) {
    this.add(disc, c, x, y, z, r, h, d)
  }
  ring(c: number, x: number, y: number, z: number, r: number, width: number, span = tau) {
    const g = new T.TorusGeometry(r, width, r > 0.1 ? 6 : 4, r > 0.6 ? 48 : r > 0.1 ? 22 : 9, span)
    g.rotateX(Math.PI / 2)
    this.add(g, c, x, y, z)
  }
  line(c: number, width: number, ...path: Point[]) {
    const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
    this.add(new T.TubeGeometry(curve, path.length * 2, width, 5, false), c)
  }
  profile(c: number, ...points: [number, number][]) {
    const shape = new T.LatheGeometry(
      points.map(([r, h]) => new T.Vector2(r, h)),
      56,
    )
    this.add(shape, c)
  }
  // Some self-shadowing remains even on low-end devices without shadow maps.
  private shade() {
    const n = 96
    const heights = new Float32Array(n * n)
    const pixel = (x: number, z: number) => Math.round(48 + x * 41) + Math.round(48 + z * 41) * n
    for (let i = 0; i < this.points.length; i += 3) {
      const p = pixel(this.points[i], this.points[i + 2])
      heights[p] = Math.max(heights[p], this.points[i + 1])
    }
    const samples = [1, n, -1, -n, n + 1, n - 1, -n + 1, -n - 1]
    for (let i = 0; i < this.points.length; i += 3) {
      const p = pixel(this.points[i], this.points[i + 2])
      const threshold = this.points[i + 1] + 0.035
      let occ = 0
      for (const dp of samples) {
        if (
          heights[p + dp] > threshold ||
          heights[p + dp * 2] > threshold + 0.03 ||
          heights[p + dp * 3] > threshold + 0.06
        )
          occ++
      }
      const shade = 1 - 0.064 * occ
      this.colors[i] *= shade
      this.colors[i + 1] *= shade
      this.colors[i + 2] *= shade
    }
  }
  finish(onPlate: boolean) {
    this.shade()
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setIndex(this.faces)
    const dishes = new T.Group()
    const dish = new T.Mesh(g, material)
    dish.name = 'food'
    dish.castShadow = true
    dish.receiveShadow = true
    dishes.add(dish)
    if (onPlate) {
      const contact = new T.Mesh(shadow, shadowMaterial)
      contact.position.set(0.018, 0.002, 0.028)
      contact.raycast = () => {}
      dishes.add(contact)
    }
    return dishes
  }
  static release() {
    shadow.dispose()
    shadowMaterial.dispose()
    material.dispose()
  }
}
