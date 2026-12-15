import { Kitchen, circle, tau } from './kitchen'

export const red = 0xef2913
export const greens = [0x4c9d2a, 0x2d751a, 0x72b72a, 0x396b13]

export function vessel(k: Kitchen, id: number) {
  const clay = id === 1 || id === 37
  const bowl = (id >= 8 && id <= 12) || (id >= 27 && id <= 31) || id === 36 || id === 38 || id === 2
  const china = id % 3 === 0 ? 0xfffcf1 : 0xfff4da
  const cobalt = id % 4 === 1 ? 0x287975 : 0x215899
  if (clay) {
    k.profile(
      0x8a4524,
      [0, 0],
      [0.56, 0.005],
      [0.72, 0.06],
      [0.82, 0.17],
      [0.855, 0.32],
      [0.8, 0.41],
      [0.84, 0.445],
      [0.83, 0.47],
      [0.76, 0.47],
      [0.75, 0.42],
      [0.77, 0.36],
      [0, 0.34],
    )
    k.ring(0x4d271d, 0, 0.457, 0, 0.787, 0.032)
    k.ring(0xc56c34, 0, 0.39, 0, 0.802, 0.013)
    for (const dir of [-1, 1]) {
      k.ring(0x72321b, dir * 0.845, 0.34, 0, 0.118, 0.043)
    }
    return 0.385
  }
  if (bowl) {
    k.profile(
      china,
      [0, 0],
      [0.45, 0.003],
      [0.5, 0.055],
      [0.51, 0.1],
      [0.7, 0.19],
      [0.84, 0.33],
      [0.96, 0.51],
      [0.997, 0.635],
      [0.994, 0.657],
      [0.96, 0.662],
      [0.93, 0.61],
      [0.885, 0.505],
      [0, 0.45],
    )
    k.ring(cobalt, 0, 0.65, 0, 0.979, 0.018)
    k.ring(cobalt, 0, 0.567, 0, 0.978, 0.011)
    k.ring(cobalt, 0, 0.531, 0, 0.969, 0.006)
    return 0.526
  }
  k.profile(
    china,
    [0, 0],
    [0.56, 0.001],
    [0.575, 0.042],
    [0.79, 0.09],
    [0.98, 0.15],
    [1, 0.17],
    [0.995, 0.188],
    [0.971, 0.201],
    [0.87, 0.181],
    [0.73, 0.128],
    [0.65, 0.118],
    [0, 0.117],
  )
  k.ring(cobalt, 0, 0.195, 0, 0.973, 0.012)
  k.ring(cobalt, 0, 0.146, 0, 0.761, 0.008)
  for (let i = 0; i < 12; i++) {
    const angle = (i * tau) / 12
    k.at(0, 0, 0, angle, () => {
      k.oval(cobalt, 0.883, 0.19, 0, 0.038, 0.009, 0.018, 0.18)
      k.oval(cobalt, 0.861, 0.186, 0.054, 0.019, 0.012, 0.035, -0.56)
      k.oval(cobalt, 0.861, 0.186, -0.054, 0.019, 0.012, 0.035, 0.56)
    })
  }
  return 0.121
}

export function sauce(k: Kitchen, c: number, r = 0.9) {
  k.disk(c, 0, -0.026, 0, r, 0.052)
  k.ring(c, 0, -0.008, 0, r - 0.015, 0.024)
  // glints along the edge of the broth
  k.at(0, 0, 0, 3.54, () => {
    k.ring(0xffdb89, 0, 0.003, 0, r - 0.055, 0.009, 0.42)
    k.ring(0xffedbc, 0, 0.004, 0, r - 0.085, 0.005, 0.24)
  })
}
export function chili(k: Kitchen) {
  k.line(
    red,
    0.042,
    [-0.17, 0, 0.035],
    [-0.025, 0.022, -0.027],
    [0.095, 0.013, -0.025],
    [0.15, 0, 0.012],
  )
  k.oval(red, -0.18, 0, 0.043, 0.077, 0.027, 0.027, -0.49)
  k.line(0x436b20, 0.018, [0.15, 0.01, 0.009], [0.179, 0.01, 0.021], [0.22, 0.026, 0.05])
}
export function leaf(k: Kitchen, color: number) {
  k.oval(color, 0, 0, 0, 0.176, 0.029, 0.072)
  k.oval(color, 0.111, 0, 0, 0.093, 0.018, 0.035)
  k.line(0x91bf49, 0.005, [-0.19, 0, 0], [-0.03, 0.031, 0], [0.153, 0.019, 0])
}

export function scatter(k: Kitchen, count: number, radius: number, func: (i: number) => void) {
  const offset = k.random() * tau
  for (let i = 0; i < count; i++) {
    const [x, z] = circle(i * 2.39996 + offset, radius * Math.sqrt((i + 0.5) / count))
    k.at(x, 0, z, k.vary(Math.PI), () => func(i))
  }
}

export function spice(k: Kitchen, y: number, r = 0.58, count = 13) {
  k.at(0, y, 0, 0, () => {
    scatter(k, count, r, (i) => {
      if (i % 4 === 0) k.oval(0x372314, 0, 0, 0, 0.024)
      else if (i % 4 === 1) k.ring(0x559025, 0, 0, 0, 0.036, 0.013)
      else k.chunk(i % 4 === 2 ? 0x88bd32 : 0x378321, 0, 0, 0, 0.099, 0.029, 0.04)
    })
  })
}

export function steak(k: Kitchen, pale = false) {
  k.oval(pale ? 0x67574d : 0x572817, 0, 0.002, 0, 0.357, 0.15, 0.255)
  k.disk(pale ? 0x67574d : 0x54200f, 0, 0.042, 0, 0.337, 0.179, 0.241)
  k.oval(pale ? 0xffe4bf : 0xce6423, 0, 0.135, 0, 0.305, 0.039, 0.206)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = 0.12 * i - 0.195
      k.oval(pale ? 0xecc799 : 0xf28a28, x, 0.166, side * 0.085, 0.04, 0.012, 0.079, -side * 0.47)
    }
  }
  k.ring(pale ? 0xaa7952 : 0x9d4619, 0, 0.174, 0, 0.04, 0.016)
  k.oval(0xffda92, 0, 0.176, 0, 0.024, 0.01, 0.024)
}
export function belly(k: Kitchen, id: number) {
  const boiled = id === 16,
    seared = id === 13,
    pickled = id === 23
  const meat = boiled ? 0xdda78a : seared ? 0x9e3b15 : pickled ? 0xca6d32 : 0xac4717
  const fat = boiled ? 0xfff4d5 : pickled ? 0xffdf9a : 0xf8b463
  const h = id === 2 ? 0.24 : 0.095
  k.chunk(meat, 0, h / 2, 0, 0.421, h, 0.259)
  k.chunk(fat, 0, h / 2, 0.087, 0.425, h + 0.008, 0.104)
  k.chunk(boiled ? 0xeabf92 : 0xc56727, 0, h / 2, 0.144, 0.422, h + 0.008, 0.043)
  k.oval(fat, -0.02, h, -0.071, 0.168, 0.009, 0.014, 0.067)
  if (seared) k.oval(0x5d2513, 0.05, h, 0.148, 0.121, 0.013, 0.013)
}
export function shrimp(k: Kitchen, pale = false) {
  for (let i = 0; i < 7; i++) {
    const theta = 0.5 + i * 0.624
    const [x, z] = circle(theta, 0.14)
    const r = 0.111 - i * 0.01
    k.oval(
      i % 2 === 0 ? (pale ? 0xffb494 : 0xfd6a15) : pale ? 0xff8054 : 0xd84411,
      x,
      0.04,
      z,
      r,
      r * 0.79,
      r * 0.95,
      theta,
    )
    k.oval(0xffc088, x, 0.04 + r * 0.72, z, r * 0.39, 0.009, 0.014, theta)
  }
  for (const angle of [0.55, -0.28]) k.oval(0xe44319, 0.028, 0.05, -0.147, 0.095, 0.034, 0.041, angle)
}
export function tomato(k: Kitchen) {
  k.oval(0xf63712, 0, 0.011, 0, 0.227, 0.111, 0.128)
  k.oval(0xff7945, 0, 0.083, 0, 0.194, 0.049, 0.092)
  for (let i = -1; i <= 1; i++) k.oval(0xffcd77, i * 0.094, 0.128, 0, 0.018, 0.011, 0.03, 0.27 * i)
}
export function tofu(k: Kitchen, braised: boolean) {
  k.chunk(braised ? 0xe08225 : 0xe69a16, 0, 0.078, 0, 0.363, 0.165, 0.315)
  k.chunk(braised ? 0xfdae43 : 0xffcd4c, 0, 0.156, 0, 0.321, 0.022, 0.28, 0.022)
  for (let i = 0; i < 8; i++)
    k.oval(i % 2 ? 0xdd8128 : 0xffdf80, k.vary(0.14), 0.167, k.vary(0.121), 0.016, 0.012, 0.014)
}
