import { useEffect, useLayoutEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as T from 'three'
import type { Plate, Point, SceneProps, Topping } from '../../types'
import { fit } from '../../features/editor/mealState'
import { RICE, seatPosition, SURFACE } from '../scene/tableware'

type Gesture = {
  pointer: number
  plate?: Plate
  seat: number
  start: Point
  dragging: boolean
  points: Topping[]
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.z - b.z)
}

export function useGestures(props: SceneProps) {
  const { camera, gl, invalidate, scene, size } = useThree()
  const current = useRef(props)
  useLayoutEffect(() => {
    current.current = props
  })

  useEffect(() => {
    const canvas = gl.domElement
    const ray = new T.Raycaster()
    const plane = new T.Plane(new T.Vector3(0, 1, 0))
    const v = new T.Vector3()
    const cursor = new T.Vector2()
    let gesture: Gesture | null = null
    // With an orthographic camera the rest of the table stays still during a drag.
    // Render it once, then draw just the lifted dish and its placement guide.
    let background: T.WebGLRenderTarget | undefined
    const hidden: T.Object3D[] = []
    function freezeTable(moving: T.Object3D) {
      const { width, height } = canvas
      background = new T.WebGLRenderTarget(width, height, {
        colorSpace: T.SRGBColorSpace,
        samples: Math.min(4, gl.capabilities.maxSamples),
      })
      moving.visible = false
      const previous = gl.getRenderTarget()
      try {
        gl.setRenderTarget(background)
        gl.render(scene, camera)
      } finally {
        moving.visible = true
        gl.setRenderTarget(previous)
      }
      scene.background = background.texture
      for (const item of scene.children) {
        if (
          item.visible &&
          item !== moving &&
          !(item instanceof T.Light) &&
          item.name !== 'destination'
        ) {
          hidden.push(item)
          item.visible = false
        }
      }
    }
    function project(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect()
      cursor.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((event.clientY - rect.top) / rect.height) * 2,
      )
      ray.setFromCamera(cursor, camera)
    }
    function hit(height: number): Point {
      plane.constant = -height
      ray.ray.intersectPlane(plane, v)
      return { x: v.x, z: v.z }
    }
    function sprinkle(plate: Plate, points: Topping[]) {
      const kind = current.current.mode
      if (kind !== 'chili' && kind !== 'onion' && kind !== 'oil') return
      const p = hit(SURFACE + plate.radius * 0.39)
      const x = (p.x - plate.x) / plate.radius
      const z = (p.z - plate.z) / plate.radius
      const sin = Math.sin(plate.rotation),
        cos = Math.cos(plate.rotation)
      const t = { kind, x: x * cos - z * sin, z: x * sin + z * cos } as Topping
      if (Math.hypot(x, z) > 0.82 || (points.length && distance(t, points[points.length - 1]) < 0.11))
        return
      if (points.length >= 32) return
      points.push(t)
    }
    function down(e: PointerEvent) {
      if (gesture || e.button !== 0 || !e.isPrimary) return
      project(e)
      const { meal } = current.current
      const plate = meal.plates.find((p) => distance(p, hit(SURFACE + p.radius * 0.31)) <= p.radius)
      const seat = meal.seats.findIndex(
        (_, i) => distance(seatPosition(i, meal.seats.length), hit(RICE)) < 0.25,
      )
      canvas.setPointerCapture(e.pointerId)
      gesture = { pointer: e.pointerId, start: hit(SURFACE), plate, seat, dragging: false, points: [] }
      if (plate) sprinkle(plate, gesture.points)
    }
    function dragPoint(g: Gesture, p: Plate) {
      const { x, z } = hit(SURFACE)
      return { x: p.x + x - g.start.x, z: p.z + z - g.start.z }
    }
    function move(e: PointerEvent) {
      if (gesture?.pointer !== e.pointerId) return
      const { plate, points, start } = gesture
      if (!plate) return
      project(e)
      const { mode, meal } = current.current
      if (mode === 'invite') return
      if (mode !== 'edit' && mode !== 'move') {
        sprinkle(plate, points)
        return
      }
      if (!gesture.dragging && distance(hit(SURFACE), start) < 0.035) return
      gesture.dragging = true
      const point = dragPoint(gesture, plate)
      const dest = fit({ ...plate, ...point }, meal.plates)
      const group = scene.getObjectByName(plate.key)
      if (group) {
        if (!background) freezeTable(group)
        group.position.set(point.x, SURFACE + 0.084, point.z)
      }
      const preview = scene.getObjectByName('destination') as T.Mesh<T.RingGeometry, T.MeshBasicMaterial>
      preview.visible = true
      preview.position.set(dest?.x ?? point.x, SURFACE + 0.005, dest?.z ?? point.z)
      preview.material.color.set(dest ? '#315d43' : '#ab402b')
      preview.scale.setScalar(plate.radius)
      invalidate()
    }
    function reset() {
      if (!gesture) return
      const { plate, pointer } = gesture
      gesture = null
      if (background) {
        scene.background = null
        background.dispose()
        background = undefined
        hidden.splice(0).forEach((item) => {
          item.visible = true
        })
      }
      if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
      if (plate) scene.getObjectByName(plate.key)?.position.set(plate.x, SURFACE, plate.z)
      const preview = scene.getObjectByName('destination')
      if (preview) preview.visible = false
      invalidate()
    }
    function up(e: PointerEvent) {
      if (gesture?.pointer !== e.pointerId) return
      project(e)
      const g = gesture
      reset()
      const { plate, points } = g
      const api = current.current
      if (plate && g.dragging) api.onMove(plate.key, dragPoint(g, plate))
      else if (plate && points.length) api.onGarnish(plate.key, points)
      else api.onTap(hit(SURFACE), plate?.key ?? null, g.seat === -1 ? null : g.seat)
    }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', reset)
    canvas.addEventListener('lostpointercapture', reset)
    window.addEventListener('blur', reset)
    return () => {
      reset()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', reset)
      canvas.removeEventListener('lostpointercapture', reset)
      window.removeEventListener('blur', reset)
    }
  }, [camera, gl, invalidate, scene, size])
}
