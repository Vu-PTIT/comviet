import { useSyncExternalStore } from 'react'
import type { Dish, Preset, Meal } from '../../types'
import { fresh } from '../../features/editor/mealState'
import { api } from '../api/client'
import { read, write } from '../storage/local'

type Draft = { version: number; meal: Meal | null }
type Cache = {
  version: number
  current: Meal
  dirty: boolean
  outbox: Meal[]
  archive: Meal[]
  recovery?: Meal
}
type Menu = { catalog: Dish[]; presets: Preset[] }
let data: Cache = { version: 0, current: fresh(), dirty: false, outbox: [], archive: [] }
let ready = false,
  busy = false,
  connected = false
let timer: number
let status = ''
let snapshot = { ...data, status }
const listeners = new Set<() => void>()
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
export const useStore = () => useSyncExternalStore(subscribe, () => snapshot)

function publish() {
  snapshot = { ...data, status }
  listeners.forEach((fn) => fn())
  if (ready) void write('kitchen', data)
}

function schedule(delay = 450) {
  window.clearTimeout(timer)
  timer = window.setTimeout(sync, delay)
}

function mergeArchive(local: Meal[], remote: Meal[]) {
  return Array.from(new Map([...remote, ...local].map((m) => [m.id, m])).values()).sort((a, b) =>
    b.date.localeCompare(a.date),
  )
}

async function sync() {
  if (busy || !ready) return
  busy = true
  let failed = false
  try {
    if (!connected) {
      const remote = await api<Draft>('draft')
      if (!data.dirty && remote.meal && !data.recovery) data.current = remote.meal
      else if (
        data.dirty &&
        remote.meal &&
        remote.version !== data.version &&
        JSON.stringify(remote.meal) !== JSON.stringify(data.current)
      )
        data.recovery = remote.meal
      data.version = remote.version
      data.archive = mergeArchive(data.outbox, await api<Meal[]>('meals'))
      connected = true
    }
    while (data.outbox.length) {
      await api<Meal>('meals', 'POST', data.outbox[0])
      data.outbox = data.outbox.slice(1)
    }
    if (data.dirty && !data.recovery) {
      const meal = data.current
      const result = await api<Draft>('draft', 'PUT', { version: data.version, meal })
      data.version = result.version
      data.dirty = data.current !== meal
    }
    status = ''
  } catch (e) {
    failed = true
    connected = false
    status =
      e instanceof Error && e.message === '409'
        ? 'Đang đối chiếu bản nháp…'
        : 'Chưa đồng bộ · Đang thử lại'
  } finally {
    busy = false
    publish()
    if (failed || (data.dirty && !data.recovery) || data.outbox.length) schedule(failed ? 6000 : 450)
  }
}

export async function load() {
  const [cache, menu] = await Promise.all([read<Cache>('kitchen'), read<Menu>('menu')])
  if (cache) data = cache
  async function fetchMenu() {
    const [catalog, presets] = await Promise.all([api<Dish[]>('catalog'), api<Preset[]>('presets')])
    const updated = { catalog, presets }
    void write('menu', updated)
    return updated
  }
  const first = menu ?? (await fetchMenu())
  if (menu) void fetchMenu().catch(() => {})
  ready = true
  publish()
  window.addEventListener('online', () => schedule(0))
  void sync()
  return first
}

export function change(current: Meal) {
  data.current = current
  data.dirty = true
  publish()
  schedule()
}

export function save(meal: Meal) {
  if (data.archive.some((m) => m.id === meal.id)) return
  data.archive = mergeArchive([meal], data.archive)
  data.outbox = [...data.outbox, meal]
  publish()
  schedule(0)
}

export function resolveConflict(useRemote: boolean) {
  const chosen = useRemote ? data.recovery : data.current
  data.recovery = undefined
  if (chosen) change(chosen)
}
