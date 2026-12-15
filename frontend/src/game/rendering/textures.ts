import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

type Brush = CanvasRenderingContext2D
const tau = Math.PI * 2

export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function texture(width: number, height: number, paint: (c: Brush) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.wrapS = map.wrapT = RepeatWrapping
  return map
}

export function wood() {
  const map = texture(1536, 1024, (c) => {
    const random = randomSource(22)
    const colors = ['#edbc89', '#ecb683', '#eab480', '#f2c28f']
    for (let p = 0; p < 4; p++) {
      c.save()
      c.translate(0, p * 256)
      c.fillStyle = colors[p]
      c.fillRect(0, 0, 1536, 256)
      c.beginPath()
      c.rect(0, 0, 1536, 256)
      c.clip()
      const knot = 100 + random() * 1300
      const yKnot = 45 + random() * 155
      for (let j = 0; j < 440; j++) {
        const y = random() * 280 - 12
        const phase = y * 0.033 + random() * 0.23
        c.beginPath()
        for (let x = 0; x <= 1536; x += 8) {
          const u = (x / 1536) * tau
          const dist = ((x - knot) / 155) ** 2 + ((y - yKnot) / 40) ** 2
          const swell = Math.exp(-dist) * Math.tanh((y - yKnot) / 8) * 25
          c.lineTo(
            x,
            y + swell + Math.sin(u * 2 + phase) * 3 + Math.cos(u * 5 - phase) * 1.5 + random() * 0.9,
          )
        }
        c.strokeStyle = random() < 0.48 ? '#9c4c19' : '#fff1bf'
        c.globalAlpha = 0.018 + random() * 0.09
        c.lineWidth = j % 10 === 0 ? random() * 9 : random() * 1.5 + 0.2
        c.stroke()
      }
      c.globalAlpha = 1
      c.fillStyle = '#7d381333'
      c.fillRect(0, 0, 1536, 1.6)
      c.fillStyle = '#fff1c399'
      c.fillRect(0, 2, 1536, 1.5)
      c.restore()
    }
  })
  map.repeat.set(4, 4)
  map.offset.set(0.2, 0.13)
  return map
}

function circle(c: Brush, r: number) {
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  c.stroke()
}

// Impression in the metal is drawn with opposite light and dark edges.
function engraving(c: Brush) {
  c.lineWidth = 2
  for (const radius of [24, 32, 148, 152, 403, 407, 436, 440]) circle(c, radius)
  for (let n = 0; n < 96; n++) {
    c.rotate(tau / 96)
    c.beginPath()
    c.moveTo(0, 409)
    c.quadraticCurveTo(-27, 420, 0, 434)
    c.quadraticCurveTo(27, 420, 0, 409)
    c.stroke()
  }
  for (let n = 0; n < 12; n++) {
    c.rotate(tau / 12)
    c.beginPath()
    c.moveTo(0, 32)
    c.bezierCurveTo(27, 71, 27, 89, 0, 135)
    c.bezierCurveTo(-27, 89, -27, 71, 0, 32)
    c.moveTo(0, 60)
    c.lineTo(0, 104)
    c.moveTo(16, 61)
    c.quadraticCurveTo(35, 76, 35, 131)
    c.quadraticCurveTo(16, 100, 17, 92)
    c.stroke()
  }
}

export function aluminium() {
  return texture(1024, 1024, (c) => {
    c.translate(512, 512)
    const shine = c.createConicGradient(0.35, 0, 0)
    const colors = [
      '#c2c5c7',
      '#e1dfd7',
      '#d1cfce',
      '#ebebe6',
      '#c0c3c3',
      '#d8d7d5',
      '#c9c8c7',
      '#f1f0ed',
      '#cdced0',
      '#c2c5c7',
    ]
    colors.forEach((color, i) => shine.addColorStop(i / (colors.length - 1), color))
    c.fillStyle = shine
    c.fillRect(-512, -512, 1024, 1024)
    const random = randomSource(1)
    for (let k = 0; k < 2200; k++) {
      c.strokeStyle = random() < 0.5 ? '#52484114' : '#ffffff32'
      c.lineWidth = 0.35 + random() * 0.6
      const a = random() * tau
      c.beginPath()
      c.arc(0, 0, random() * 512, a, a + random() * 2)
      c.stroke()
    }
    for (const [offset, stroke] of [
      [0, '#5c585543'],
      [2, '#ffffffa4'],
    ] as const) {
      c.translate(offset, offset)
      c.strokeStyle = stroke
      engraving(c)
      c.translate(-offset, -offset)
    }
    const bevel = c.createRadialGradient(0, 0, 0, 0, 0, 512)
    bevel.addColorStop(0, '#ede9e6aa')
    bevel.addColorStop(0.8, '#eee7df18')
    bevel.addColorStop(0.94, '#847c7614')
    bevel.addColorStop(1, '#4d433e69')
    c.fillStyle = bevel
    c.fillRect(-512, -512, 1024, 1024)
  })
}

export function basket() {
  return texture(1024, 1024, (c) => {
    const random = randomSource(4)
    c.fillStyle = '#9b5624'
    c.fillRect(0, 0, 1024, 1024)
    for (let y = 0; y < 1024; y += 32) {
      for (let x = 0; x < 1024; x += 32) {
        c.save()
        c.translate(x + 16, y + 16)
        if ((x + y) % 64) c.rotate(Math.PI / 2)
        const gradient = c.createLinearGradient(-16, 0, 16, 0)
        gradient.addColorStop(0, '#995122')
        gradient.addColorStop(0.28, '#e6b160')
        gradient.addColorStop(0.68, '#efc880')
        gradient.addColorStop(1, '#ad6e35')
        c.fillStyle = gradient
        c.fillRect(-16, -15, 32, 30)
        for (let j = 0; j < 15; j++) {
          c.fillStyle = random() < 0.5 ? '#fff8c33b' : '#92521830'
          c.fillRect(-16, random() * 30 - 15, 32, 1.5)
        }
        c.restore()
      }
    }
  })
}

export function shadowMap() {
  return texture(256, 256, (c) => {
    const ink = c.createRadialGradient(128, 128, 0, 128, 128, 128)
    ink.addColorStop(0, '#311200c0')
    ink.addColorStop(0.57, '#311200b5')
    ink.addColorStop(0.78, '#31120056')
    ink.addColorStop(0.93, '#3112000e')
    ink.addColorStop(1, '#31120000')
    c.fillStyle = ink
    c.fillRect(0, 0, 256, 256)
  })
}

export function ceramic() {
  return texture(1024, 256, (c) => {
    c.fillStyle = '#fffdf4'
    c.fillRect(0, 0, 1024, 256)
    c.fillStyle = '#194a92'
    for (const y of [43, 51, 102, 110, 180, 191]) c.fillRect(0, y, 1024, y % 2 ? 4 : 6)
    for (let f = 0; f < 12; f++) {
      c.save()
      c.translate(((f + 0.5) * 1024) / 12, 77)
      c.scale(1.9, 1)
      c.fillStyle = '#2862a9'
      for (let j = 0; j < 6; j++) {
        c.rotate(tau / 6)
        c.beginPath()
        c.ellipse(0, 12, 4.5, 8.5, 0.17, 0, tau)
        c.fill()
      }
      c.restore()
    }
  })
}
