import * as T from 'three'

export function frame(camera: T.OrthographicCamera, width: number, height: number, seats: number) {
  camera.position.set(0, 6.2, 2.55)
  camera.lookAt(0, 0.084, 0)
  const span = seats === 4 ? [2.92, 2.76] : seats === 6 ? [3.43, 3.23] : [2.55, 3.25]
  camera.zoom = Math.min(width / span[0], height / span[1])
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

export function photograph(gl: T.WebGLRenderer, scene: T.Scene, seats: number) {
  const size = 1080
  const camera = new T.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0.1, 20)
  frame(camera, size, size, seats)
  camera.layers.set(0)
  const target = new T.WebGLRenderTarget(size, size, {
    samples: Math.min(gl.capabilities.maxSamples, 4),
    colorSpace: T.SRGBColorSpace,
  })
  const previous = gl.getRenderTarget()
  const pixels = new Uint8Array(size * size * 4)
  try {
    gl.setRenderTarget(target)
    gl.render(scene, camera)
    gl.readRenderTargetPixels(target, 0, 0, size, size, pixels)
  } finally {
    gl.setRenderTarget(previous)
    target.dispose()
  }
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(size, size)
  const stride = 4 * size
  for (let row = 0; row < size; row++) {
    image.data.set(pixels.subarray(row * stride, (row + 1) * stride), (size - row - 1) * stride)
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}
