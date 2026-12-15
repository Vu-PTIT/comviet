import { useEffect, useState } from 'react'
import type { Meal } from '../../types'
import { read } from '../../data/storage/local'
import { dateText } from '../result/photo'
function Entry({ meal, onCopy }: { meal: Meal; onCopy: (m: Meal) => void }) {
  const [thumb, setThumb] = useState('')
  useEffect(() => {
    void read<string>('photo-' + meal.id).then((t) => setThumb(t ?? ''))
  }, [meal.id])
  return (
    <article>
      {thumb ? (
        <img alt="" src={thumb} />
      ) : (
        <div>
          {meal.plates.slice(0, 4).map((p) => (
            <img key={p.key} alt="" width={60} src={'/assets/thumbnails/' + p.dish + '.webp'} />
          ))}
        </div>
      )}
      <strong>{meal.title || 'Mâm Cơm Việt'}</strong>
      <small>
        {dateText(meal.date)} · {meal.seats.length} người
      </small>
      <button onClick={() => onCopy(meal)}>Bày lại</button>
    </article>
  )
}
export default function MealBook({ meals, onCopy }: { meals: Meal[]; onCopy: (m: Meal) => void }) {
  return (
    <section>
      <h2>Sổ cơm nhà</h2>
      {meals.length === 0 ? (
        <p>Bày mâm rồi nhấn “Mời cả nhà!” để lưu bữa cơm đầu tiên.</p>
      ) : (
        <div className="book">
          {meals.map((m) => (
            <Entry meal={m} onCopy={onCopy} key={m.id} />
          ))}
        </div>
      )}
    </section>
  )
}
