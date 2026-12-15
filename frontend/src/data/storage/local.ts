import { get, set } from 'idb-keyval'

export async function read<T>(key: string) {
  try {
    return await get<T>(key)
  } catch {
    return undefined
  }
}

export function write(key: string, data: unknown) {
  return set(key, data).catch(() => {
    window.dispatchEvent(new CustomEvent('localerror'))
  })
}
