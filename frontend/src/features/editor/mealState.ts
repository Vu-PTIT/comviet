import type { Dish, Meal, Plate, Point, Preset } from '../../types'

export const uid = () => crypto.randomUUID()

export function fresh(): Meal {
  return {
    id: uid(),
    schema: 1,
    tray: 'metal',
    seats: [null, null, null, null],
    plates: [],
    title: '',
    message: '',
    date: new Date().toISOString(),
  }
}

export function plate(dish: Dish, point: Point): Plate {
  return { ...point, key: uid(), dish: dish.id, radius: dish.radius, rotation: 0, toppings: [] }
}

export function arrange(preset: Preset, catalog: Dish[]) {
  const centers =
    preset.dishes.length === 3
      ? [
          [-0.38, -0.14],
          [0.36, -0.2],
          [0, 0.43],
        ]
      : [
          [-0.37, -0.3],
          [0.35, -0.27],
          [-0.27, 0.37],
          [0.36, 0.37],
        ]
  return preset.dishes.map((id, i) =>
    plate(
      catalog.find((d) => d.id === id)!,
      { x: centers[i][0], z: centers[i][1] },
    ),
  )
}

export function fit(candidate: Plate, plates: Plate[]) {
  const { x, z, radius, key } = candidate
  const other = plates.filter((p) => p.key !== key)
  function fits(x: number, z: number) {
    return (
      Math.hypot(x, z) + radius <= 0.94 &&
      other.every((p) => Math.hypot(p.x - x, p.z - z) >= p.radius + radius + 0.018)
    )
  }
  if (fits(x, z)) return candidate
  for (let step = 1; step <= 14; step++) {
    const distance = (radius * step) / 14
    for (let i = 0; i < 48; i++) {
      const dx = x + distance * Math.cos((i * Math.PI) / 24)
      const dz = z + distance * Math.sin((i * Math.PI) / 24)
      if (fits(dx, dz)) return { ...candidate, x: dx, z: dz }
    }
  }
  return null
}

export function comment(meal: Meal) {
  if (meal.message.trim()) return meal.message.trim()
  const has = (dish: number) => meal.plates.some((p) => p.dish === dish)
  if (has(1) && has(8)) return 'Cá kho ăn với canh chua, nhớ xới thêm cơm nha.'
  if (has(9) && has(32)) return 'Hôm nay có canh cua, cà pháo giòn ở bên cạnh.'
  if (has(39) && has(35)) return 'Gắp thêm củ dưa hành ăn với miếng bánh chưng nhé.'
  if (meal.plates.some((p) => [11, 12, 36, 37, 38].includes(p.dish) && Math.hypot(p.x, p.z) < 1 / 3))
    return 'Chén chấm ở giữa, ai cũng tiện tay.'
  return 'Cơm nóng rồi, mình ăn thôi!'
}
