import { Download, Share2, BookHeart, Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Meal } from '../../types'
import { photo } from './photo'

type Props = {
  scene: HTMLCanvasElement
  meal: Meal
  onSave: (meal: Meal, thumb: string) => void
  onNew: () => void
  onBack: () => void
}

export default function MealResult({ scene, meal, onSave, onNew, onBack }: Props) {
  const [editing, set] = useState(meal)
  const [saved, setSaved] = useState(false)
  const [image, setImage] = useState('')
  const canvas = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    let active = true
    void photo(scene, editing).then((c) => {
      if (active) {
        canvas.current = c
        setImage(c.toDataURL('image/png'))
      }
    })
    return () => {
      active = false
    }
  }, [scene, editing])
  function persist() {
    if (!canvas.current || saved) return
    const small = document.createElement('canvas')
    small.width = 216
    small.height = 270
    small.getContext('2d')!.drawImage(canvas.current, 0, 0, 216, 270)
    onSave(editing, small.toDataURL('image/webp', 0.82))
    setSaved(true)
  }
  function download() {
    persist()
    const link = document.createElement('a')
    link.href = image
    link.download = 'mam-com-viet.png'
    link.click()
  }
  async function share() {
    persist()
    const file = new File([await (await fetch(image)).blob()], 'mam-com-viet.png', { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    download()
  }
  return (
    <div className="result">
      {image && <img alt="Ảnh mâm cơm" src={image} />}
      <section>
        <h2>Mời cả nhà!</h2>
        <label>
          Tên bữa cơm
          <input
            disabled={saved}
            maxLength={32}
            placeholder="Mâm Cơm Việt"
            value={editing.title}
            onChange={(e) => set({ ...editing, title: e.target.value })}
          />
        </label>
        <label>
          Lời nhắn
          <textarea
            disabled={saved}
            maxLength={80}
            placeholder="Hôm nay bạn muốn mời ai ăn cơm?"
            value={editing.message}
            onChange={(e) => set({ ...editing, message: e.target.value })}
          />
        </label>
        <button className="primary" onClick={persist} disabled={!image || saved}>
          {saved ? (
            <>
              <Check />
              Đã lưu vào sổ
            </>
          ) : (
            <>
              <BookHeart />
              Lưu vào sổ
            </>
          )}
        </button>
        <div className="pair">
          <button disabled={!image} onClick={download}>
            <Download />
            Tải ảnh
          </button>
          <button disabled={!image} onClick={share}>
            <Share2 />
            Chia sẻ
          </button>
        </div>
        <div className="pair">
          <button onClick={onBack}>Bày tiếp</button>
          <button
            disabled={!image}
            onClick={() => {
              persist()
              onNew()
            }}
          >
            Mâm mới
          </button>
        </div>
      </section>
    </div>
  )
}
