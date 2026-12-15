import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BookHeart,
  ChevronDown,
  Check,
  Move,
  RotateCw,
  Scaling,
  Trash2,
  Undo2,
  Redo2,
  Users,
  Volume2,
  VolumeX,
  X,
  Hand,
  Utensils,
  Plus,
  CheckCheck,
} from 'lucide-react'
import TableScene from '../game/scene/TableScene'
import { change, resolveConflict, save, useStore } from '../data/sync/store'
import { write } from '../data/storage/local'
import { arrange, fit, fresh, plate, uid } from '../features/editor/mealState'
import DishPicker from '../features/catalog/DishPicker'
import MealBook from '../features/meal-book/MealBook'
import MealResult from '../features/result/MealResult'
import { play } from './sound'
import type { Dish, Meal, Mode, Plate, Point, Preset, SceneProps } from '../types'

export default function App({ catalog, presets }: { catalog: Dish[]; presets: Preset[] }) {
  const { current: meal, archive, status, recovery } = useStore()
  const [past, setPast] = useState<Meal[]>([])
  const [future, setFuture] = useState<Meal[]>([])
  const [active, pick] = useState<number | null>(null)
  const [mode, setMode] = useState<Mode>('edit')
  const [selected, select] = useState<string | null>(null)
  const [sound, toggle] = useState(() => {
    try {
      return localStorage.getItem('sound') !== 'off'
    } catch {
      return true
    }
  })
  const [capturing, setCapturing] = useState(false)
  const suggestionShown = useRef(false)
  const [notice, notify] = useState('')
  const [dialog, open] = useState<'book' | 'seats' | 'new' | 'result' | null>(null)
  const [target, setTarget] = useState(4)
  const [kept, keep] = useState<number[]>([])
  const [shot, setShot] = useState<HTMLCanvasElement | null>(null)
  const [finished, setFinished] = useState<Meal | null>(null)
  const capture = useRef<SceneProps['capture']['current']>(null)
  const timer = useRef(0)
  const toast = useCallback((message: string) => {
    notify(message)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => notify(''), 2700)
  }, [])
  const { plates, seats } = meal
  const current = plates.find((p) => p.key === selected)
  const dish = (id: number) => catalog.find((d) => d.id === id)!
  const clean = (next: Mode = 'edit') => {
    pick(null)
    select(null)
    setMode(next)
    notify('')
  }
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const localError = () => toast('Thiết bị chưa lưu được bản nháp.')
    const cancel = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !dialog) clean()
    }
    window.addEventListener('localerror', localError)
    window.addEventListener('keydown', cancel)
    return () => {
      window.removeEventListener('localerror', localError)
      window.removeEventListener('keydown', cancel)
    }
  }, [dialog, toast])
  useEffect(() => {
    if (dialog || recovery) modal.current?.showModal()
    else modal.current?.close()
  }, [dialog, recovery])

  function commit(update: Partial<Meal>, tone?: Parameters<typeof play>[0]) {
    setPast([...past.slice(-64), meal])
    setFuture([])
    change({ ...meal, ...update })
    if (sound && tone) play(tone)
    notify('')
  }
  function history(redo: boolean) {
    if (redo) {
      if (!future.length) return
      change(future[0])
      setPast([...past, meal])
      setFuture(future.slice(1))
    } else {
      if (!past.length) return
      change(past[past.length - 1])
      setPast(past.slice(0, -1))
      setFuture([meal, ...future])
    }
    clean()
  }
  function place(p: Plate) {
    const spot = fit(p, plates)
    if (!spot) {
      toast('Chỗ này chật rồi. Thử dời đĩa hoặc đổi cỡ nhé.')
      return false
    }
    commit(
      {
        plates: plates.some((item) => item.key === p.key)
          ? plates.map((item) => (item.key === p.key ? spot : item))
          : [...plates, spot],
      },
      'plate',
    )
    return true
  }
  function move(key: string, point: Point) {
    const from = plates.find((p) => p.key === key)
    if (from && place({ ...from, ...point })) clean()
  }
  const tap: SceneProps['onTap'] = (point, key, seat) => {
    const hit = plates.find((p) => p.key === key)
    if (mode === 'invite') {
      if (hit && dish(hit.dish).pickable) select(hit.key)
      else if (seat !== null && current) {
        commit({ seats: seats.map((id, i) => (seat === i ? current.dish : id)) }, 'sticks')
        clean()
        toast('Đã gắp mời! Bạn có thể viết lời nhắn khi chụp ảnh.')
      } else toast(current ? 'Chọn một bát cơm để mời.' : 'Chọn một món có thể gắp nhé.')
      return
    }
    if (mode === 'move' && current) {
      move(current.key, point)
      return
    }
    if (mode !== 'edit') {
      toast('Vuốt trên phần thức ăn để thêm gia vị.')
      return
    }
    if (hit) {
      pick(null)
      select(selected === key ? null : key)
      return
    }
    if (active !== null && Math.hypot(point.x, point.z) < 1.04) {
      if (place(plate(dish(active), point))) {
        if (!plates.length)
          try {
            localStorage.setItem('placed', '1')
          } catch {}
        const pair = ({ 9: 32, 24: 38, 39: 35 } as Record<number, number>)[active]
        if (pair && !suggestionShown.current && !plates.some((p) => p.dish === pair)) {
          suggestionShown.current = true
          toast('Ăn kèm ' + dish(pair).name.toLowerCase() + ' cũng ngon đấy!')
        }
      }
    } else clean()
  }
  function resize(count: number) {
    const filled = seats.filter((id) => id !== null)
    if (filled.length > count) {
      setTarget(count)
      keep([])
      return
    }
    const next = seats.slice(0, count)
    while (next.length < count) next.push(null)
    for (const id of seats.slice(count)) if (id !== null) next[next.indexOf(null)] = id
    if (count !== seats.length) commit({ seats: next })
    open(null)
    clean()
  }
  function finish() {
    clean()
    setCapturing(true)
    // Wait for the selection and plate animation to settle before rendering the photo.
    window.setTimeout(() => {
      try {
        if (!capture.current) throw new Error()
        setShot(capture.current())
        setFinished({ ...meal, id: uid(), date: new Date().toISOString() })
        open('result')
      } catch {
        toast('Chưa chụp được ảnh, bạn thử lại nhé.')
      } finally {
        setCapturing(false)
      }
    }, 340)
  }
  function reset() {
    if (plates.length) {
      save({ ...meal, id: uid(), date: new Date().toISOString(), title: meal.title || 'Mâm đang dọn' })
    }
    suggestionShown.current = false
    commit(fresh())
    clean()
    open(null)
  }
  const canFinish = plates.some((p) => dish(p.dish).group !== 'Đồ chấm')
  const canOffer = plates.some((p) => dish(p.dish).pickable)
  const first = useRef(
    (() => {
      try {
        return !localStorage.getItem('placed')
      } catch {
        return true
      }
    })(),
  )
  if (plates.length) first.current = false
  const hint =
    mode === 'invite'
      ? selected
        ? 'Chọn bát cơm để mời'
        : 'Chọn món muốn gắp mời'
      : mode === 'move'
        ? 'Chạm vào vị trí muốn dời đến'
        : mode !== 'edit'
          ? 'Vuốt trên món để thêm gia vị'
          : active
            ? 'Chạm lên mâm để dọn ' + dish(active).name.toLowerCase()
            : first.current
              ? 'Chọn món rồi chạm lên mâm để dọn nhé.'
              : ''
  return (
    <main>
      <header>
        <h1>
          <img src="/bowl.svg" alt="" />
          Mâm Cơm Việt
        </h1>
        <nav>
          <button
            onClick={() => {
              setTarget(seats.length)
              open('seats')
            }}
            aria-label={seats.length + ' người'}
          >
            <Users />
            {seats.length}
            <span>người</span>
            <ChevronDown size={15} />
          </button>
          <button aria-label="Sổ cơm nhà" onClick={() => open('book')}>
            <BookHeart />
            <span>Sổ cơm nhà</span>
          </button>
          <button
            className="round"
            aria-label={sound ? 'Tắt âm thanh' : 'Bật âm thanh'}
            onClick={() => {
              toggle(!sound)
              if (!sound) play('sticks')
              try {
                localStorage.setItem('sound', sound ? 'off' : 'on')
              } catch {}
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </nav>
      </header>
      <div className={'workspace' + (capturing ? ' capturing' : '')} inert={capturing}>
        <div className={'table ' + (active ? 'placing' : '')}>
          <TableScene
            meal={meal}
            selected={selected}
            mode={mode}
            pickable={catalog.filter((d) => d.pickable).map((d) => d.id)}
            onTap={tap}
            onMove={move}
            onError={toast}
            capture={capture}
            onGarnish={(key, points) => {
              commit(
                {
                  plates: plates.map((p) =>
                    p.key === key ? { ...p, toppings: [...p.toppings, ...points].slice(-80) } : p,
                  ),
                },
                'sprinkle',
              )
            }}
          />
          {status && <small className="status">{status}</small>}
          {(notice || hint) && (
            <div className={'hint ' + (notice ? 'alert' : '')} role="status">
              {!notice && <Hand size={18} />}
              {notice || hint}
            </div>
          )}
          {current && mode === 'edit' && (
            <div className="tools">
              <button onClick={() => setMode('move')}>
                <Move />
                Dời
              </button>
              <button onClick={() => place({ ...current, rotation: current.rotation + Math.PI / 6 })}>
                <RotateCw />
                Xoay
              </button>
              <button
                onClick={() =>
                  place({
                    ...current,
                    radius:
                      dish(current.dish).radius *
                      (current.radius === dish(current.dish).radius ? 0.75 : 1),
                  })
                }
              >
                <Scaling />
                Đổi cỡ
              </button>
              <button
                onClick={() => {
                  commit({ plates: plates.filter((p) => p.key !== selected) })
                  clean()
                }}
              >
                <Trash2 />
                Cất đi
              </button>
              <button className="plain" aria-label="Bỏ chọn" onClick={() => clean()}>
                <X />
              </button>
            </div>
          )}
        </div>
        <div className="actions">
          <button
            aria-label="Hoàn tác"
            title="Hoàn tác"
            className="round"
            disabled={!past.length}
            onClick={() => history(false)}
          >
            <Undo2 />
          </button>
          <button
            aria-label="Làm lại"
            title="Làm lại"
            className="round"
            disabled={!future.length}
            onClick={() => history(true)}
          >
            <Redo2 />
          </button>
          <button className="round" title="Mâm mới" aria-label="Mâm mới" onClick={() => open('new')}>
            <Plus />
          </button>
          <button
            className="offer"
            disabled={!canOffer}
            aria-pressed={mode === 'invite'}
            onClick={() => clean(mode === 'invite' ? 'edit' : 'invite')}
          >
            <Utensils />
            Gắp mời
          </button>
          <button className="primary finish" disabled={!canFinish} onClick={finish}>
            <CheckCheck />
            Mời cả nhà!
          </button>
        </div>
        <DishPicker
          catalog={catalog}
          presets={presets}
          meal={meal}
          mode={mode}
          active={active}
          onPick={(id) => {
            clean()
            pick(id)
          }}
          onTool={(tool) => clean(mode === tool ? 'edit' : tool)}
          onTray={(tray) => {
            if (tray !== meal.tray) commit({ tray })
            clean()
          }}
          onPreset={(p) => {
            commit({
              plates: arrange(p, catalog),
              title: p.name,
              message: '',
              seats: seats.map(() => null),
            })
            clean()
          }}
        />
      </div>
      <dialog
        ref={modal}
        className={dialog ?? ''}
        onCancel={(e) => {
          e.preventDefault()
          if (!recovery) open(null)
        }}
        onClick={(e) => {
          if (e.target === modal.current && !recovery) open(null)
        }}
      >
        <div className="sheet">
          {!recovery && (
            <button className="plain close" aria-label="Đóng" onClick={() => open(null)}>
              <X />
            </button>
          )}
          {recovery ? (
            <>
              <h2>Có hai bản nháp</h2>
              <p>Mâm trên thiết bị và bản lưu trên máy chủ khác nhau.</p>
              <button onClick={() => resolveConflict(false)}>Giữ bản trên thiết bị</button>
              <button onClick={() => resolveConflict(true)}>Mở bản trên máy chủ</button>
            </>
          ) : dialog === 'book' ? (
            <MealBook
              meals={archive}
              onCopy={(m) => {
                commit({ ...m, id: uid() })
                open(null)
                clean()
              }}
            />
          ) : dialog === 'result' && finished && shot ? (
            <MealResult
              scene={shot}
              meal={finished}
              onSave={(m, thumb) => {
                save(m)
                void write('photo-' + m.id, thumb)
                change({ ...meal, title: m.title, message: m.message })
              }}
              onNew={() => {
                commit(fresh())
                clean()
                open(null)
              }}
              onBack={() => open(null)}
            />
          ) : dialog === 'new' ? (
            <>
              <h2>Dọn mâm mới?</h2>
              <p>Mâm đang dọn sẽ được cất vào Sổ cơm nhà.</p>
              <div className="pair">
                <button onClick={() => open(null)}>Hủy</button>
                <button className="primary" onClick={reset}>
                  Mâm mới
                </button>
              </div>
            </>
          ) : dialog === 'seats' ? (
            <>
              <h2>Nhà mình mấy người?</h2>
              <div className="pair">
                {[2, 4, 6].map((n) => (
                  <button key={n} aria-pressed={target === n} onClick={() => resize(n)}>
                    {n} người
                  </button>
                ))}
              </div>
              {target < seats.filter(Boolean).length && (
                <>
                  <p>Chọn {target} bát đã được gắp mời để giữ lại.</p>
                  <div className="keep">
                    {seats.map(
                      (id, i) =>
                        id && (
                          <button
                            key={i}
                            aria-pressed={kept.includes(i)}
                            onClick={() =>
                              keep(kept.includes(i) ? kept.filter((k) => k !== i) : [...kept, i])
                            }
                          >
                            Bát {i + 1} · {dish(id).name}
                          </button>
                        ),
                    )}
                  </div>
                  <button
                    className="primary"
                    disabled={kept.length !== target}
                    onClick={() => {
                      commit({ seats: seats.filter((_, i) => kept.includes(i)) })
                      open(null)
                      clean()
                    }}
                  >
                    <Check />
                    Xong
                  </button>
                </>
              )}
            </>
          ) : null}
        </div>
      </dialog>
    </main>
  )
}
