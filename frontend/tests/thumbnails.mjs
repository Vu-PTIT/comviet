import { launch } from './browser.mjs'
import { createServer } from 'vite'
import { writeFile, mkdir } from 'node:fs/promises'
const server = await createServer({ server: { host: '127.0.0.1', port: 5279 } })
await server.listen()
const browser = await launch()
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e))
  await page.route('**/blank', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<body></body>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'blank')
  const images = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { makeDish } = await import('/src/game/models/dishes.ts')
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(256, 224)
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-1.23, 1.23, 1.076, -1.076, 0.01, 20)
    camera.position.set(0, 5, 3.8)
    camera.lookAt(0, 0.18, 0)
    const lamp = new T.DirectionalLight('#fff6ed', 2.35)
    lamp.position.set(-3, 5, -3)
    scene.add(lamp, new T.HemisphereLight('#fff9ed', '#efd1bc', 1.96))
    const result = []
    for (let i = 1; i <= 40; i++) {
      const dish = makeDish(i)
      scene.add(dish)
      renderer.render(scene, camera)
      result.push(renderer.domElement.toDataURL('image/webp', 0.95).split(',')[1])
      scene.remove(dish)
    }
    return result
  })
  await mkdir('public/assets/thumbnails', { recursive: true })
  for (const [i, b64] of images.entries())
    await writeFile('public/assets/thumbnails/' + (i + 1) + '.webp', Buffer.from(b64, 'base64'))
  console.log(images.length + ' thumbnails')
} finally {
  await browser.close()
  await server.close()
}
