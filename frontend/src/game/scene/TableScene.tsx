import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import type { Plate, SceneProps, Topping } from '../../types'
import { makeDish, makeBite, disposeDishes } from '../models/dishes'
import { frame, photograph } from '../rendering/camera'
import { useGestures } from '../input/gestures'
import {
  disposeGroup,
  makePlaceSetting,
  makeTable,
  makeTray,
  RICE,
  seatAngle,
  seatPosition,
  SURFACE,
} from './tableware'

function highlight(color: string) {
  // Layer 1 is for editor affordances, invisible to the photo camera.
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.009} layers={1}>
      <ringGeometry args={[1.012, 1.072, 64]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

function garnish(model: T.Group, toppings: Topping[]) {
  const group = new T.Group()
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0))
  const material = new T.MeshStandardMaterial({ roughness: 0.4 })
  const rings = new T.InstancedMesh(new T.TorusGeometry(1, 0.3, 5, 10), material, toppings.length)
  const dummy = new T.Object3D()
  const food = model.getObjectByName('food') as T.Mesh
  // Work in the original model's local coordinates, even when its parent moves.
  const mesh = new T.Mesh(food.geometry, food.material)
  toppings.forEach(({ kind, x, z }, index) => {
    ray.ray.origin.set(x, 3, z)
    const y = ray.intersectObject(mesh, false)[0]?.point.y ?? 0.35
    const r = kind === 'oil' ? 0.09 : kind === 'chili' ? 0.069 : 0.048
    dummy.position.set(x, y + 0.025, z)
    dummy.scale.set(r, r * 0.8, kind === 'oil' ? 0.015 : r)
    dummy.rotation.set(-Math.PI / 2, 0.13, index * 2.4)
    dummy.updateMatrix()
    rings.setMatrixAt(index, dummy.matrix)
    rings.setColorAt(
      index,
      new T.Color(kind === 'chili' ? '#f43816' : kind === 'oil' ? '#c3b52e' : '#54ac27'),
    )
  })
  group.add(rings)
  return group
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Food({ plate, focus }: { plate: Plate; focus: boolean }) {
  const model = useMemo(() => makeDish(plate.dish), [plate.dish])
  const additions = useMemo(
    () => (plate.toppings.length ? garnish(model, plate.toppings) : null),
    [model, plate.toppings],
  )
  useEffect(
    () => () => {
      if (additions) disposeGroup(additions)
    },
    [additions],
  )
  const inner = useRef<T.Group>(null!)
  const remaining = useRef(reduced() ? 0 : 0.18)
  useFrame(({ invalidate }, delta) => {
    if (remaining.current <= 0) return
    remaining.current = Math.max(0, remaining.current - Math.min(delta, 0.04))
    inner.current.position.y = remaining.current ** 2 * 12
    invalidate()
  })
  return (
    <group
      position={[plate.x, SURFACE, plate.z]}
      rotation-y={plate.rotation}
      scale={plate.radius}
      name={plate.key}
    >
      <group ref={inner}>
        <primitive object={model} dispose={null} />
        {additions && <primitive object={additions} />}
      </group>
      {focus && highlight('#308653')}
    </group>
  )
}

function Portion({ id }: { id: number }) {
  const bite = useMemo(() => makeBite(id), [id])
  const group = useRef<T.Group>(null!)
  const remaining = useRef(reduced() ? 0 : 0.3)
  useFrame(({ invalidate }, delta) => {
    if (remaining.current <= 0) return
    remaining.current = Math.max(0, remaining.current - Math.min(delta, 0.04))
    const t = remaining.current / 0.3
    group.current.position.y = RICE + Math.sin(Math.PI * t) * 0.29
    group.current.position.z = -0.55 * t
    invalidate()
  })
  return (
    <group ref={group} position-y={RICE}>
      <primitive object={bite} dispose={null} scale={0.26} />
    </group>
  )
}

function Place({
  base,
  index,
  count,
  id,
  focus,
}: {
  base: T.Group
  index: number
  count: number
  id: number | null
  focus: boolean
}) {
  const place = useMemo(() => base.clone(), [base])
  useEffect(
    () => () =>
      place.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
      }),
    [place],
  )
  const { x, z } = seatPosition(index, count)
  return (
    <group position={[x, 0, z]} rotation-y={Math.PI - seatAngle(index, count)}>
      <primitive object={place} dispose={null} />
      {focus && (
        <group scale={0.216} position-y={0.01}>
          {highlight('#315d43')}
        </group>
      )}
      {id && <Portion key={id} id={id} />}
    </group>
  )
}

function DiningTable(props: SceneProps) {
  const { meal, selected, mode, pickable, capture } = props
  const { gl, camera, scene, size, invalidate, setDpr } = useThree()
  const table = useMemo(makeTable, [])
  const tray = useMemo(() => makeTray(meal.tray === 'bamboo'), [meal.tray])
  const place = useMemo(makePlaceSetting, [])
  useEffect(() => () => disposeGroup(tray), [tray])
  useEffect(
    () => () => {
      disposeGroup(table)
      disposeGroup(place)
      disposeDishes()
    },
    [table, place],
  )
  useGestures(props)

  const count = meal.seats.length
  useLayoutEffect(() => {
    const top = size.width < 530 ? 42 : 52
    const bottom = size.width < 530 ? 60 : 80
    frame(camera as T.OrthographicCamera, size.width, Math.max(100, size.height - top - bottom), count)
    const shift = (bottom - top) / 2 / camera.zoom
    camera.translateY(-shift)
    camera.updateMatrixWorld()
    camera.layers.enable(1)
    invalidate()
  }, [camera, size, count, invalidate])
  useLayoutEffect(() => {
    capture.current = () => photograph(gl, scene, count)
    return () => {
      capture.current = null
    }
  }, [capture, gl, scene, count])
  useEffect(() => {
    const canvas = gl.domElement
    function lost(event: Event) {
      event.preventDefault()
      props.onError('Đang khôi phục bàn ăn…')
    }
    function restored() {
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [gl, props.onError, invalidate])

  // Count only consecutive frames during active interaction, excluding idle periods.
  const meter = useRef({ count: 0, slow: 0, light: false })
  useFrame((state, delta) => {
    const perf = meter.current
    if (delta < 0.12) {
      perf.count++
      if (delta > 0.029) perf.slow++
      if (perf.count === 50) {
        if (!perf.light && perf.slow > 10) {
          perf.light = true
          setDpr(1)
        } else if (perf.light && perf.slow === 0) {
          perf.light = false
          setDpr(Math.min(1.5, devicePixelRatio))
        }
        perf.count = perf.slow = 0
      }
    }
    const calls = String(state.gl.info.render.calls)
    if (gl.domElement.dataset.calls !== calls) gl.domElement.dataset.calls = calls
  })
  const inviting = mode === 'invite'
  return (
    <>
      <hemisphereLight args={['#fff9ed', '#efd1bc', 1.88]} />
      <directionalLight position={[-3, 5, -3]} color="#fff6ed" intensity={2.08} />
      <primitive object={table} />
      <primitive object={tray} />
      {meal.seats.map((id, i) => (
        <Place key={i} base={place} id={id} index={i} count={count} focus={inviting && !!selected} />
      ))}
      {meal.plates.map((p) => (
        <Food
          key={p.key}
          plate={p}
          focus={p.key === selected || (inviting && !selected && pickable.includes(p.dish))}
        />
      ))}
      <mesh name="destination" rotation-x={-Math.PI / 2} visible={false} layers={1}>
        <ringGeometry args={[1.01, 1.07, 56]} />
        <meshBasicMaterial />
      </mesh>
    </>
  )
}

export default function TableScene(props: SceneProps) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 6.2, 2.55], near: 0.1, far: 20 }}
      style={{ touchAction: 'none' }}
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false }}
      flat
      fallback={<p>Cần trình duyệt hỗ trợ WebGL 2 để mở bàn ăn.</p>}
    >
      <DiningTable {...props} />
    </Canvas>
  )
}
