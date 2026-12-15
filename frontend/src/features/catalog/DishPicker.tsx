import { Check, ChevronDown, CookingPot, Leaf, Search, Sparkles, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Dish, Meal, Mode, Preset } from '../../types'

const groups = ['Món chính', 'Rau', 'Canh', 'Ăn kèm', 'Đồ chấm', 'Bánh', 'Thêm chút']
const extras = [
  ['onion', 'Hành lá'],
  ['chili', 'Ớt lát'],
  ['oil', 'Mỡ hành'],
] as const
const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll('đ', 'd')

type Props = {
  catalog: Dish[]
  meal: Meal
  presets: Preset[]
  active: number | null
  mode: Mode
  onPick: (id: number | null) => void
  onTool: (mode: Mode) => void
  onTray: (tray: Meal['tray']) => void
  onPreset: (preset: Preset) => void
}

export default function DishPicker({
  catalog,
  meal,
  active,
  mode,
  onPick,
  onTool,
  presets,
  onPreset,
  onTray,
}: Props) {
  const [tab, setTab] = useState(groups[0])
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const vegan =
    meal.plates.length > 0 && meal.plates.every((p) => catalog.find((d) => d.id === p.dish)?.vegan)
  const foods = catalog.filter((d) =>
    search ? fold([d.name, ...d.aliases].join(' ')).includes(fold(query.trim())) : d.group === tab,
  )
  function changeTab(group: string) {
    setSearch(false)
    setQuery('')
    setTab(group)
    onPick(null)
    panel.current?.scrollTo(0, 0)
  }
  return (
    <aside className="picker">
      <div className="pickerHead">
        {search ? (
          <input
            autoFocus
            placeholder="Tìm món ăn…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Tìm món ăn"
          />
        ) : (
          <h2>
            <CookingPot /> Chọn món
          </h2>
        )}
        <button
          aria-label={search ? 'Đóng tìm kiếm' : 'Tìm món ăn'}
          className="plain"
          onClick={() => {
            setQuery('')
            setSearch(!search)
            panel.current?.scrollTo(0, 0)
          }}
        >
          {search ? <X /> : <Search />}
        </button>
        <button
          className="suggest"
          aria-pressed={tab === 'Mâm' && !search}
          onClick={() => changeTab(tab === 'Mâm' && !search ? groups[0] : 'Mâm')}
        >
          <Sparkles size={16} /> Mâm gợi ý <ChevronDown size={14} />
        </button>
      </div>
      <div className="tabs">
        {groups.map((g) => (
          <button
            key={g}
            aria-pressed={g === tab && !search}
            onClick={(e) => {
              changeTab(g)
              e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })
            }}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="items" ref={panel}>
        {tab === 'Mâm' && !search ? (
          <div className="presets">
            <div className="materials">
              {(['metal', 'bamboo'] as const).map((t) => (
                <button key={t} aria-pressed={t === meal.tray} onClick={() => onTray(t)}>
                  <span className={t} />
                  {t === 'metal' ? 'Mâm nhôm' : 'Mâm tre'}
                  {t === meal.tray && <Check size={16} />}
                </button>
              ))}
            </div>
            {presets.map((p) => (
              <button className="preset" key={p.id} onClick={() => onPreset(p)}>
                <span>
                  {p.dishes.map((id) => (
                    <img key={id} alt="" src={catalog.find((d) => d.id === id)?.thumbnail} />
                  ))}
                </span>
                {p.name}
              </button>
            ))}
          </div>
        ) : tab === 'Thêm chút' && !search ? (
          <div className="foodGrid">
            {extras.map(([kind, name]) => (
              <button
                key={kind}
                className="food"
                onClick={() => onTool(kind)}
                aria-pressed={mode === kind}
              >
                <span className={'garnish ' + kind}>
                  <i />
                  <i />
                  <i />
                </span>
                {kind === 'oil' && vegan ? 'Dầu hành' : name}
              </button>
            ))}
          </div>
        ) : (
          <div className="foodGrid">
            {foods.map((d) => {
              const count = meal.plates.filter((p) => p.dish === d.id).length
              return (
                <button
                  className="food"
                  key={d.id}
                  aria-label={d.name}
                  aria-pressed={active === d.id}
                  onClick={() => onPick(active === d.id ? null : d.id)}
                  title={d.description}
                >
                  <img alt="" src={d.thumbnail} draggable={false} />
                  <span>{d.name}</span>
                  {active === d.id && (
                    <b>
                      <Check size={14} />
                    </b>
                  )}
                  {count > 0 && <em>{count}</em>}
                  {d.vegan && <Leaf className="leaf" size={13} aria-label="Chay" />}
                </button>
              )
            })}
            {!foods.length && <p>Chưa có món này trong bếp.</p>}
          </div>
        )}
      </div>
    </aside>
  )
}
