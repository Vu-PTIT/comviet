import type { Meal } from '../../types'
import { comment } from '../editor/mealState'

export function dateText(iso: string) {
  return new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export async function photo(scene: HTMLCanvasElement, meal: Meal) {
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff6e4'
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.drawImage(scene, 0, 0, 1080, 1080)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#315d43'
  ctx.font = '700 50px Lora, "Be Vietnam Pro",sans-serif'
  ctx.fillText(meal.title.trim() || 'Mâm Cơm Việt', 540, 1158, 985)
  ctx.fillStyle = '#543924'
  ctx.font = '400 32px "Be Vietnam Pro",sans-serif'
  let line = '',
    y = 1216
  for (const word of comment(meal).split(/\s+/)) {
    if (line && ctx.measureText(line + ' ' + word).width > 985 && y === 1216) {
      ctx.fillText(line, 540, y, 985)
      y += 42
      line = ''
    }
    line = (line + ' ' + word).trim()
  }
  ctx.fillText(line, 540, y, 985)
  ctx.font = '600 22px "Be Vietnam Pro",sans-serif'
  ctx.fillStyle = '#a14730'
  ctx.fillText('Mâm Cơm Việt   •   ' + dateText(meal.date), 540, 1315)
  return canvas
}
