export type Dish = {
  id: number
  name: string
  group: string
  radius: number
  vegan: boolean
  pickable: boolean
  thumbnail: string
  model: number
  description: string
  aliases: string[]
}

export type Preset = { id: number; name: string; dishes: number[] }
export type Point = { x: number; z: number }
export type Topping = Point & { kind: 'onion' | 'chili' | 'oil' }
export type Plate = Point & {
  key: string
  dish: number
  radius: number
  rotation: number
  toppings: Topping[]
}

export type Meal = {
  id: string
  schema: number
  tray: 'metal' | 'bamboo'
  seats: (number | null)[]
  plates: Plate[]
  title: string
  message: string
  date: string
}

export type Mode = 'edit' | 'move' | 'invite' | Topping['kind']
export type SceneProps = {
  pickable: number[]
  meal: Meal
  mode: Mode
  selected: string | null
  onTap: (point: Point, plateKey: string | null, seatIndex: number | null) => void
  onMove: (key: string, point: Point) => void
  onGarnish: (key: string, points: Topping[]) => void
  capture: { current: (() => HTMLCanvasElement) | null }
  onError: (text: string) => void
}
