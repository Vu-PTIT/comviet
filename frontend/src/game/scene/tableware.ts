import * as T from 'three'
import { aluminium, basket, ceramic, randomSource, shadowMap, wood } from '../rendering/textures'

export const SURFACE = 0.052
export const RICE = 0.206

export function seatAngle(i: number, count: number) {
  return (i * Math.PI * 2) / count + (count === 6 ? Math.PI / 6 : count === 4 ? Math.PI / 4 : 0)
}

export function seatPosition(i: number, count: number) {
  const a = seatAngle(i, count)
  return { x: Math.sin(a) * 1.37, z: -Math.cos(a) * 1.37 }
}

function horizontal(geometry: T.BufferGeometry, material: T.Material, y: number) {
  const m = new T.Mesh(geometry, material)
  m.rotation.x = -Math.PI / 2
  m.position.y = y
  return m
}

function lathe(pairs: number[][], material: T.Material, segments = 96) {
  return new T.Mesh(
    new T.LatheGeometry(
      pairs.map(([x, y]) => new T.Vector2(x, y)),
      segments,
    ),
    material,
  )
}

function rim(radius: number, thickness: number, y: number, color: string) {
  return horizontal(
    new T.TorusGeometry(radius, thickness, 8, 128),
    new T.MeshStandardMaterial({ color }),
    y,
  )
}

function shadow(map: T.Texture, size: number, x: number, z: number, opacity = 0.7) {
  const m = horizontal(
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      opacity,
    }),
    0.001,
  )
  m.position.x = x
  m.position.z = z
  return m
}

export function makeTable() {
  const table = new T.Group()
  const surface = horizontal(new T.PlaneGeometry(12, 8), new T.MeshBasicMaterial({ map: wood() }), 0)
  const shade = shadowMap()
  table.add(surface, shadow(shade, 2.77, 0.044, 0.05), shadow(shade, 2.43, 0.02, 0.022, 0.97))
  return table
}

export function makeTray(bamboo: boolean) {
  const tray = new T.Group()
  const top = horizontal(
    new T.CircleGeometry(1.005, 160),
    new T.MeshBasicMaterial({
      map: bamboo ? basket() : aluminium(),
    }),
    SURFACE,
  )
  if (bamboo) top.rotation.z = Math.PI / 4
  tray.add(top)
  const material = new T.MeshStandardMaterial({
    color: bamboo ? '#bb7433' : '#d1d6db',
    roughness: bamboo ? 0.63 : 0.34,
    metalness: bamboo ? 0 : 0.08,
    side: T.DoubleSide,
  })
  tray.add(
    lathe(
      [
        [1.015, 0.002],
        [1.055, 0.016],
        [1.091, 0.074],
        [1.099, 0.099],
        [1.096, 0.104],
        [1.077, 0.113],
        [1.046, 0.102],
        [1.028, 0.079],
        [1.015, 0.062],
        [1, 0.052],
      ],
      material,
      160,
    ),
  )
  if (bamboo) {
    tray.add(rim(1.082, 0.018, 0.11, '#ddac6c'), rim(1.048, 0.012, 0.103, '#e8be78'))
    const binding = new T.InstancedMesh(
      new T.CylinderGeometry(0.009, 0.009, 0.09, 6),
      new T.MeshStandardMaterial({ color: '#b56d2b' }),
      112,
    )
    const dummy = new T.Object3D()
    for (let i = 0; i < binding.count; i++) {
      const a = (Math.PI * 2 * i) / binding.count
      dummy.position.set(1.064 * Math.sin(a), 0.114, 1.064 * Math.cos(a))
      dummy.rotation.set(Math.PI * 0.42, a, 0, 'YXZ')
      dummy.updateMatrix()
      binding.setMatrixAt(i, dummy.matrix)
    }
    tray.add(binding)
  } else {
    tray.add(
      rim(1.087, 0.016, 0.104, '#ecebe6'),
      rim(1.052, 0.005, 0.108, '#ffffff'),
      rim(1.009, 0.006, 0.056, '#c6c6c3'),
      rim(0.965, 0.003, 0.053, '#eae9e5'),
    )
  }
  return tray
}

function rice() {
  const random = randomSource(84)
  const grains = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshStandardMaterial({ roughness: 0.8 }),
    340,
  )
  const dummy = new T.Object3D()
  for (let i = 0; i < grains.count; i++) {
    const angle = i * 2.39996
    const radius = Math.sqrt((i + 1) / grains.count)
    const shade = 1 - random() * 0.14
    dummy.position.set(
      0.167 * radius * Math.sin(angle),
      RICE - 0.052 * radius * radius + 0.006 * random(),
      0.167 * radius * Math.cos(angle),
    )
    dummy.rotation.set(random() * 0.5, random() * Math.PI, random() * 0.4)
    dummy.scale.set(0.009, 0.008, 0.013 + random() * 0.007)
    dummy.updateMatrix()
    grains.setMatrixAt(i, dummy.matrix)
    grains.setColorAt(i, new T.Color(shade, shade * 0.97, shade * 0.88))
  }
  return grains
}

export function makePlaceSetting() {
  const setting = new T.Group()
  const shade = shadowMap()
  const glaze = new T.MeshStandardMaterial({ map: ceramic(), roughness: 0.23 })
  setting.add(shadow(shade, 0.57, 0.037, 0.044), shadow(shade, 0.41, 0.01, 0.012))
  setting.add(
    lathe(
      [
        [0.06, 0],
        [0.095, 0.008],
        [0.097, 0.022],
        [0.134, 0.04],
        [0.159, 0.067],
        [0.19, 0.117],
        [0.202, 0.157],
        [0.207, 0.184],
        [0.205, 0.19],
        [0.195, 0.19],
        [0.19, 0.178],
        [0.18, 0.15],
        [0.17, 0.127],
        [0.15, 0.104],
        [0.124, 0.084],
        [0.081, 0.065],
        [0, 0.054],
      ],
      glaze,
      64,
    ),
  )
  setting.add(rim(0.201, 0.0045, 0.191, '#24518e'))
  setting.add(
    lathe(
      [
        [0.178, 0.115],
        [0.177, 0.148],
        [0.148, 0.164],
        [0.11, 0.181],
        [0.066, 0.193],
        [0, 0.2],
      ],
      new T.MeshStandardMaterial({ color: '#ebe1d2' }),
      36,
    ),
    rice(),
  )
  const wood = new T.MeshStandardMaterial({ color: '#8d4924', roughness: 0.48 })
  const brass = new T.MeshStandardMaterial({ color: '#e5bc67', roughness: 0.42 })
  const handle = new T.MeshStandardMaterial({ color: '#632f21' })
  for (const offset of [-0.019, 0.019]) {
    const stick = new T.Group()
    stick.position.set(0.297 + offset, 0.019, 0.018)
    stick.scale.z = 0.89
    stick.rotation.y = -0.07
    function section(bottom: number, top: number, length: number, z: number, material: T.Material) {
      const cylinder = new T.Mesh(new T.CylinderGeometry(top, bottom, length, 10), material)
      cylinder.rotation.x = Math.PI / 2
      cylinder.position.z = z
      stick.add(cylinder)
    }
    section(0.008, 0.014, 0.54, -0.07, wood)
    section(0.014, 0.015, 0.148, 0.274, handle)
    section(0.0146, 0.0147, 0.012, 0.207, brass)
    section(0.0148, 0.0149, 0.006, 0.224, brass)
    const contact = shadow(shade, 0.96, 0.014, 0.012, 0.77)
    contact.scale.x = 0.087
    contact.position.y = -0.017
    stick.add(contact)
    setting.add(stick)
  }
  return setting
}

export function disposeGroup(group: T.Object3D) {
  group.traverse((mesh) => {
    if (mesh instanceof T.InstancedMesh) mesh.dispose()
    if (mesh instanceof T.Mesh) {
      mesh.geometry.dispose()
      mesh.material.map?.dispose()
      mesh.material.dispose()
    }
  })
}
