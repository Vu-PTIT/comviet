import type { Group, Mesh } from 'three'
import { Kitchen, tau, circle } from './kitchen'
import {
  vessel,
  sauce,
  chili,
  greens,
  leaf,
  scatter,
  spice,
  steak,
  belly,
  shrimp,
  tomato,
  tofu,
  red,
} from './ingredients'

function omelette(k: Kitchen) {
  k.oval(0xd26b10, 0, 0.04, 0, 0.758, 0.08, 0.7, 0.33)
  for (let i = 0; i < 13; i++) {
    const t = (i * tau) / 13
    const [x, z] = circle(t, 0.512 + k.vary(0.034))
    k.oval(0xed8e14, x, 0.054, z, 0.226, 0.067, 0.199, t)
    k.oval(i % 3 ? 0xffc51e : 0xffb114, x, 0.081, z, 0.201, 0.072, 0.196, t)
  }
  k.oval(0xffc419, 0, 0.092, 0, 0.489, 0.082, 0.477)
  k.at(0, 0.153, 0, 0, () =>
    scatter(k, 42, 0.61, (i) => {
      if (i % 3) k.oval(i % 2 ? 0xffd642 : 0xed9219, 0, 0, 0, 0.057, 0.017, 0.027)
      else k.chunk(i % 2 ? 0x3b9922 : 0x256b12, 0, 0.01, 0, 0.106, 0.028, 0.038)
    }),
  )
}

function cucumber(k: Kitchen) {
  k.disk(0x2e771c, 0, 0.053, 0, 0.211, 0.1, 0.168)
  k.disk(0xb6e765, 0, 0.104, 0, 0.193, 0.009, 0.151)
  k.oval(0xe0f19a, 0, 0.11, 0, 0.137, 0.007, 0.11)
  for (let i = 0; i < 3; i++) {
    k.at(0, 0.118, 0, (i * tau) / 3, () => {
      k.oval(0xfff6ce, 0.06, 0, 0.028, 0.035, 0.006, 0.012, 0.29)
      k.oval(0xfff6ce, 0.06, 0, -0.028, 0.035, 0.006, 0.012, -0.29)
    })
  }
}

function greensPlate(k: Kitchen, id: number) {
  if (id === 5 || id === 26) {
    const long = id === 5
    for (let i = 0; i < (long ? 26 : 14); i++) {
      const a = i * 0.42
      const r = 0.24 + 0.39 * k.random()
      const h = 0.021 + i * 0.008
      k.at(0, h, 0, a, () => {
        k.line(
          greens[i % 4],
          long ? 0.026 : 0.032,
          [-r, -0.023, 0.05],
          [-r * 0.57, 0.01, -r * 0.76],
          [0.12, 0.03, -r],
          [r, 0.02, -r * 0.25],
          [r * 0.8, 0.013, r * 0.46],
        )
        k.at(r * 0.79, 0.04, r * 0.45, a, () => leaf(k, greens[(i + 1) % 4]), 0, 0, long ? 0.9 : 1.19)
      })
    }
    for (let i = 0; i < (long ? 9 : 17); i++) {
      const [x, z] = circle(i * 2.4, Math.sqrt(i) * 0.125)
      k.at(
        x,
        long ? 0.242 : 0.166,
        z,
        k.vary(Math.PI),
        () => leaf(k, greens[i % 4]),
        k.vary(0.17),
        k.vary(0.15),
        long ? 0.81 : 1.4,
      )
    }
    return
  }
  if (id === 6 || id === 24) {
    const light = id === 24
    for (let i = 0; i < 10; i++) {
      k.at(
        0,
        0.082,
        0,
        (i * tau) / 10,
        () => {
          k.oval(0xe3efa3, 0.256, 0.011, 0, 0.31, 0.068, 0.102)
          for (const s of [-1, 0, 1]) {
            const c = light ? [0xacd052, 0xbfda76, 0xd2ec91][s + 1] : greens[(i + s + 1) % 4]
            k.oval(c, 0.561, 0.048, s * 0.091, 0.227, 0.057, 0.108, s * 0.33)
          }
          k.line(
            0xeaf3b3,
            0.018,
            [0.19, 0.073, 0],
            [0.314, 0.105, 0],
            [0.548, 0.126, 0],
            [0.7, 0.089, 0],
          )
        },
        k.vary(0.083),
        k.vary(0.056),
      )
    }
    if (!light)
      k.at(0, 0.203, 0, 0, () =>
        scatter(k, 13, 0.357, () => k.oval(0xffd56a, 0, 0.002, 0, 0.063, 0.03, 0.041)),
      )
    return
  }
  if (id === 7) {
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14
      const [x, z] = circle(a, 0.564)
      k.at(x, 0.056, z, a + 0.7, () => cucumber(k), -0.35, 0.12)
    }
    for (let i = 0; i < 5; i++) {
      const [x, z] = circle((i * tau) / 5, 0.222)
      k.at(x, 0.1, z, (i * tau) / 5, () => cucumber(k), -0.23, 0.12)
    }
    k.at(0, 0.236, 0, 0.53, () => chili(k))
    return
  }
  for (let i = 0; i < 6; i++) {
    k.chunk(
      i % 2 ? 0xf99119 : 0xff6811,
      k.vary(0.19),
      0.115 + 0.12 * (i % 2),
      -0.52 + 0.15 * i,
      0.68,
      0.146,
      0.135,
      -0.36,
    )
  }
  for (let i = 0; i < 5; i++) {
    k.at(-0.41 + i * 0.101, 0.157, 0.31 + 0.09 * k.vary(), 0.36, () => {
      k.oval(0x77a21e, 0, 0, 0, 0.083, 0.081, 0.373)
      k.disk(0x498712, 0, 0, 0.277, 0.089, 0.118)
    })
    k.at(0.363 + k.vary(0.177), 0.181, k.vary(0.41), i, () => {
      k.oval(0x8dbb38, 0, -0.036, 0, 0.11, 0.085, 0.16)
      scatter(k, 8, 0.129, (j) => k.oval(greens[j % 4], 0, 0.034, 0, 0.081))
    })
  }
}

function chicken(k: Kitchen, boiled: boolean) {
  k.oval(boiled ? 0xffdfb1 : 0x954318, 0, 0.067, 0, 0.226, 0.118, 0.148)
  k.oval(boiled ? 0xffc846 : 0xd65918, 0.011, 0.108, -0.04, 0.221, 0.1, 0.14)
  k.oval(boiled ? 0xf2bc6d : 0x7b3818, -0.157, 0.107, 0.094, 0.087, 0.074, 0.084)
  k.oval(0xffdbac, -0.172, 0.169, 0.119, 0.041, 0.022, 0.044)
  k.oval(0x974832, -0.173, 0.189, 0.119, 0.022, 0.007, 0.025)
}

function springRoll(k: Kitchen, cut: boolean) {
  k.at(
    0,
    0.104,
    0,
    0,
    () => {
      k.disk(0xe28b1c, 0, 0, 0, 0.113, 0.595)
      k.disk(0xffb62c, 0, 0, 0, 0.116, 0.424)
      k.ring(0x9d5315, 0, 0.281, 0, 0.097, 0.019)
      if (cut)
        k.at(0, 0.304, 0, 0, () =>
          scatter(k, 23, 0.085, (i) => {
            k.oval([0x522014, 0xffce93, 0x9d612a, 0xcc6233][i % 4], 0, 0, 0, 0.023, 0.012, 0.021)
          }),
        )
      for (let i = 0; i < 18; i++) {
        const [x, z] = circle(k.vary(3), 0.114)
        k.oval(i % 2 ? 0xe28111 : 0xffdd75, x, k.vary(0.249), z, 0.017, 0.019, 0.014)
      }
    },
    cut ? 0.998 : 1.59,
  )
}

function giolua(k: Kitchen) {
  const r = 0.739
  for (let i = 0; i < 8; i++) {
    k.at(0, 0, 0, (i * tau) / 8, () => {
      const [x, z] = circle(Math.PI / 8, 0.032)
      k.at(x, 0, z, 0, () => {
        // Tessellate each slice around a common axis.
        for (let j = 0; j < 11; j++) {
          k.at(0, 0, 0, j * 0.069 + 0.04, () => {
            k.chunk(0xffdaab, r * 0.49, 0.1, 0, r, 0.181, 0.052)
          })
        }
        for (let j = 0; j < 5; j++) {
          const [u, v] = circle(0.34 + k.vary(0.245), 0.425 + k.vary(0.22))
          k.oval(0xca9273, u, 0.19, v, 0.015, 0.009, 0.022)
        }
      })
    })
  }
}
function mackerel(k: Kitchen) {
  k.oval(0x623329, 0, 0.083, 0, 0.591, 0.117, 0.126)
  k.oval(0xbd6935, 0, 0.129, 0.026, 0.523, 0.086, 0.095)
  k.oval(0x804432, -0.417, 0.108, 0, 0.148, 0.106, 0.126)
  k.oval(0xffdfb5, -0.434, 0.211, 0, 0.04, 0.011, 0.041)
  k.oval(0x352420, -0.434, 0.22, 0, 0.022, 0.01, 0.023)
  for (const d of [-1, 1]) k.oval(0x713428, 0.561, 0.078, d * 0.039, 0.098, 0.036, 0.047, 0.55 * d)
  for (const i of [-2, -1, 0, 1, 2])
    k.oval(0xf1964e, 0.113 * i, 0.215, 0.027, 0.011, 0.006, 0.059, -0.376)
}

function friedPlate(k: Kitchen, id: number) {
  if (id === 14 || id === 4) {
    if (id === 4) sauce(k, 0xce2a12, 0.763)
    for (let i = 0; i < 9; i++) {
      const [x, z] = circle((i * tau) / 8, i === 8 ? 0 : 0.52)
      k.at(
        x,
        0.029 + k.vary(0.016),
        z,
        (i * tau) / 8 + k.vary(0.18),
        () => {
          tofu(k, id === 4)
          if (i === 4 && id === 14) k.chunk(0xfff4c5, 0, 0.176, 0, 0.285, 0.025, 0.236)
        },
        k.vary(0.141),
        k.vary(0.079),
      )
    }
    if (id === 4)
      for (const i of [0, 1, 2]) {
        const [x, z] = circle((i * tau) / 3, 0.3)
        k.at(x, 0.187, z, (i * tau) / 3, () => tomato(k))
      }
    spice(k, 0.211)
  } else if (id === 1) {
    sauce(k, 0x7c2b12, 0.76)
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3 - 0.21
      const [x, z] = circle(a, 0.354)
      k.at(x, 0.041, z, a + 1.2, () => steak(k), k.vary(0.087))
    }
    spice(k, 0.219, 0.53, 20)
    k.at(0.063, 0.236, 0, -0.84, () => chili(k), 0, 0, 1.22)
    k.at(-0.133, 0.225, -0.115, -2.2, () => chili(k))
  } else if (id === 2) {
    sauce(k, 0x9f411a)
    scatter(k, 9, 0.695, () => belly(k, id))
    for (const x of [-0.298, 0.316]) {
      k.at(x, 0.209, -x * 0.69, k.vary(0.56), () => {
        k.oval(0xffdfa1, 0, 0, 0, 0.309, 0.139, 0.202)
        k.oval(0xfff2cb, 0, 0.072, 0, 0.289, 0.073, 0.196)
        k.oval(0xff9215, 0.036, 0.129, 0, 0.124, 0.039, 0.126)
      })
    }
    spice(k, 0.202, 0.543, 6)
  } else if (id === 3) omelette(k)
  else if (id === 15) {
    sauce(k, 0xb03719, 0.739)
    for (let i = -1; i <= 1; i++) k.at(-i * 0.051, 0.042, i * 0.286, 0.116, () => mackerel(k))
    k.at(0.22, 0.24, -0.19, -0.74, () => tomato(k))
    k.at(-0.32, 0.233, 0.22, 0.22, () => tomato(k))
    k.at(-0.12, 0.234, -0.146, 0.28, () => chili(k))
    spice(k, 0.245, 0.423, 7)
  } else if (id === 13 || id === 16 || id === 23) {
    if (id === 13) {
      scatter(k, 16, 0.596, () => k.at(0, 0.074 + k.vary(0.035), 0, 0, () => belly(k, id), k.vary(0.28)))
      spice(k, 0.19, 0.575, 24)
    } else {
      for (const x of [-0.232, 0.232])
        for (let i = 0; i < 6; i++) {
          k.at(x, 0.079, -0.461 + i * 0.18, 0.023, () => belly(k, id), 0.407)
        }
      k.at(-0.08, 0.193, -0.013, -0.389, () => chili(k))
      k.at(0.078, 0.191, 0.058, 0.29, () => leaf(k, greens[0]))
    }
  } else if (id === 17 || id === 19) {
    scatter(k, 11, 0.585, () => k.at(0, 0.035 + k.vary(0.023), 0, 0, () => chicken(k, id === 19)))
    if (id === 17) {
      k.at(0, 0.227, 0, 0, () =>
        scatter(k, 32, 0.534, (i) => k.ring(i % 4 === 0 ? red : 0xfab839, 0, 0, 0, 0.033, 0.013)),
      )
    } else {
      k.at(0, 0.237, 0, 0, () =>
        scatter(k, 14, 0.421, () => k.oval(0x457514, 0, 0, 0, 0.112, 0.012, 0.015)),
      )
    }
  } else if (id === 18) {
    sauce(k, 0xc04510, 0.716)
    scatter(k, 10, 0.537, () => k.at(0, 0.063, 0, 0, () => shrimp(k)))
    spice(k, 0.164)
  } else if (id === 20) {
    for (let i = -2; i <= 2; i++) k.at(i * 0.238, 0.025, -0.194, -0.069, () => springRoll(k, false))
    for (let i = -1; i <= 1; i++) k.at(i * 0.361, 0.098, 0.301, 0.877, () => springRoll(k, true))
  } else if (id === 21) giolua(k)
  else if (id === 22) {
    k.profile(0xf4c59d, [0, 0], [0.713, 0.014], [0.622, 0.291], [0.584, 0.312], [0, 0.313])
    k.at(0, 0.306, 0, 0, () =>
      scatter(k, 38, 0.513, (i) =>
        k.oval(i % 4 === 0 ? 0x563220 : 0xd29670, 0, 0, 0, 0.114, 0.017, i % 4 === 0 ? 0.029 : 0.066),
      ),
    )
    for (let i = 0; i < 5; i++) {
      const [x, z] = circle((i * tau) / 5, 0.088)
      k.oval(0xf67912, x, 0.331, z, 0.083, 0.022, 0.05, (i * tau) / 5)
    }
  }
}

function soup(k: Kitchen, id: number) {
  const broth: Record<number, number> = {
    8: 0xe29f45,
    9: 0x809835,
    10: 0xfbaa2c,
    27: 0xf3de9d,
    28: 0xc3c94e,
    29: 0xe7c479,
    30: 0xe8ab51,
    31: 0xc77428,
  }
  sauce(k, broth[id])
  if (id === 8) {
    k.at(0.032, 0.032, 0.026, 0.435, () => steak(k, true), 0, 0.046, 1.13)
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      const [x, z] = circle(a, 0.603 + k.vary(0.05))
      k.at(x, 0.019, z, a + 0.52, () => {
        switch (i % 4) {
          case 0:
            tomato(k)
            break
          case 1:
            k.disk(0x57942d, 0, 0, 0, 0.127, 0.113)
            k.disk(0xc1da57, 0, 0.06, 0, 0.099, 0.01)
            for (let j = 0; j < 5; j++) {
              const [dx, dz] = circle((j * tau) / 5, 0.058)
              k.oval(0xfff3aa, dx, 0.068, dz, 0.026, 0.013, 0.023)
            }
            break
          case 2:
            k.chunk(0xffd21f, 0, 0.017, 0, 0.224, 0.145, 0.233)
            break
          default:
            k.oval(0xadcf63, 0, 0.003, 0, 0.189, 0.096, 0.057, 0.52)
            k.oval(0xffefb5, 0.012, 0.034, 0.087, 0.165, 0.023, 0.019, 0.51)
        }
      })
    }
    spice(k, 0.18, 0.259, 7)
  } else if (id === 9) {
    scatter(k, 20, 0.692, (i) => leaf(k, greens[i % 4]))
    for (const angle of [0, 0.95, 2.6, 3.77, 5.2]) {
      const [x, z] = circle(angle, 0.52)
      k.at(x, 0.07, z, angle, () => {
        k.disk(0x78ac30, 0, 0, 0, 0.193, 0.058, 0.147)
        k.disk(0xd5df8b, 0, 0.029, 0, 0.173, 0.012, 0.132)
      })
    }
    for (let i = 0; i < 3; i++) {
      const [x, z] = circle((i * tau) / 3 + 0.17, 0.233)
      k.at(x, 0.065, z, 0, () => {
        k.oval(0xb86534, 0, 0, 0, 0.208, 0.113, 0.18)
        scatter(k, 21, 0.175, (j) =>
          k.oval(j % 3 ? 0xcc8953 : 0xf9ae60, 0, k.vary(0.033) + 0.066, 0, 0.052),
        )
      })
    }
  } else if (id === 10) {
    scatter(k, 11, 0.673, () =>
      k.chunk(k.random() > 0.45 ? 0xfa8311 : 0xffad0e, 0, k.vary(0.028) + 0.027, 0, 0.329, 0.172, 0.328),
    )
    k.at(0, 0.135, 0, 0, () =>
      scatter(k, 27, 0.58, (i) => k.oval(i % 2 ? 0xd27726 : 0xffdb8d, 0, 0, 0, 0.047, 0.031, 0.039)),
    )
    k.at(0, 0.164, 0, 1, () => leaf(k, 0x3a9513))
    k.at(0.107, 0.163, 0.045, 0.17, () => leaf(k, 0x44ab11))
  } else if (id === 27) {
    scatter(k, 25, 0.67, (i) =>
      k.oval(i % 3 ? 0xb8d764 : 0xe2ef99, 0, k.vary(0.029), 0, 0.204, 0.067, 0.086),
    )
    k.at(0, 0.065, 0, 0, () =>
      scatter(k, 20, 0.706, () => {
        k.oval(0x804926, 0, 0.006, 0, 0.071, 0.033, 0.048)
        k.oval(0xe6a454, -0.027, 0.023, 0, 0.049, 0.025, 0.04)
      }),
    )
    spice(k, 0.084)
  } else if (id === 28) {
    scatter(k, 21, 0.638, (i) => {
      k.oval(greens[i % 4], 0, 0.006, 0, 0.182, 0.052, 0.153)
      k.chunk(0xa5cc3d, 0, 0.025, 0.06, 0.28, 0.072, 0.072, 0.148)
    })
    k.at(0, 0.069, 0, 0, () => scatter(k, 5, 0.543, () => shrimp(k, true)))
  } else if (id === 29) {
    for (let i = 0; i < 3; i++) {
      const [x, z] = circle((i * tau) / 3 + 0.34, 0.431)
      k.at(
        x,
        0.065,
        z,
        i,
        () => {
          k.disk(0x50942b, 0, 0, 0, 0.312, 0.207)
          for (let j = 0; j < 20; j++) {
            const [u, v] = circle((j * tau) / 20, 0.292)
            k.oval(j % 2 ? 0x9abf2a : 0x679d23, u, 0.057, v, 0.073, 0.12, 0.057, (j * tau) / 20)
          }
          k.ring(0xb0d03b, 0, 0.104, 0, 0.22, 0.029)
          k.oval(0xf7c896, 0, 0.093, 0, 0.208, 0.065, 0.208)
          k.at(0, 0.152, 0, 0, () =>
            scatter(k, 13, 0.171, (j) =>
              k.oval(j % 3 ? 0xb68059 : 0x443122, 0, -0.013, 0, 0.017, 0.014, 0.026),
            ),
          )
        },
        k.vary(0.193),
        k.vary(0.146),
      )
    }
    spice(k, 0.034, 0.25, 6)
  } else if (id === 30) {
    scatter(k, 12, 0.688, (i) => {
      if (i % 3 === 0) tomato(k)
      else if (i % 3 === 1) k.oval(0x818518, 0, 0.043, 0, 0.164, 0.176, 0.156)
      else k.oval(0xf1c2a8, 0, 0.008, 0, 0.198, 0.081, 0.176)
    })
    spice(k, 0.12, 0.552)
  } else if (id === 31) {
    scatter(k, 15, 0.592, (i) => k.chunk(i % 2 ? 0xd98c2f : 0xe9ad55, 0, 0.015, 0, 0.389, 0.081, 0.131))
    k.at(0, 0.041, 0, 0, () =>
      scatter(k, 4, 0.502, () => {
        k.oval(0xd57e48, 0, 0.035, 0, 0.268, 0.152, 0.219)
        k.oval(0xffd6a5, 0, 0.133, 0, 0.194, 0.084, 0.169)
        k.disk(0xa16e42, 0, 0.212, 0, 0.09, 0.025)
        k.disk(0xffe7b0, 0, 0.228, 0, 0.056, 0.012)
      }),
    )
    k.at(0.058, 0.231, -0.035, 0.32, () => leaf(k, 0x628c22))
  }
}

function pickles(k: Kitchen, id: number) {
  if (id === 33) {
    scatter(k, 32, 0.569, (i) => {
      k.at(
        0,
        0.093 + k.vary(0.045),
        0,
        0,
        () => {
          const c = [0xff8023, 0xffeba7, 0xdede83][i % 3]
          k.chunk(c, 0, 0, 0, 0.27, 0.082, 0.121)
          for (let j = -2; j <= 2; j++) k.chunk(c, j * 0.053, 0.036, 0, 0.03, 0.03, 0.116)
        },
        k.vary(0.48),
        k.vary(0.241),
      )
    })
    return
  }
  scatter(k, id === 34 ? 14 : 11, 0.57, (i) =>
    k.at(0, 0.126 + k.vary(0.024), 0, 0, () => {
      if (id === 34) {
        if (i % 3 === 0) k.at(0, 0.059, 0, 0, () => shrimp(k), 0, 0, 0.61)
        else {
          k.oval(0xfff2c4, 0, 0, 0, 0.149, 0.093, 0.107)
          k.oval(0xfcecac, 0.122, 0, 0, 0.12, 0.059, 0.044)
        }
      } else if (id === 35) {
        k.oval(i % 3 ? 0xffe7cd : 0xd7a3ac, 0, 0, 0, 0.172, 0.149, 0.176)
        k.oval(0xfff8d9, 0.114, 0.072, 0, 0.098, 0.069, 0.069)
      } else {
        k.oval(0xfff3c0, 0, 0, 0, 0.174, 0.153, 0.175)
        if (i % 3 === 0) k.disk(0xffda8d, 0, 0.127, 0, 0.116, 0.071)
        else k.oval(0x8c7318, 0, 0.147, 0, 0.059, 0.016, 0.051)
      }
    }),
  )
  if (id === 32 || id === 35) k.at(0.055, 0.284, 0, 0.725, () => chili(k))
}

function dips(k: Kitchen, id: number) {
  const broth: Record<number, number> = {
    11: 0xdf6c0b,
    12: 0x37170f,
    36: 0x853533,
    37: 0x732211,
    38: 0xb7590d,
  }
  sauce(k, broth[id], id === 37 ? 0.76 : 0.9)
  if (id === 12) return
  if (id === 11 || id === 36) {
    scatter(k, id === 36 ? 23 : 54, 0.745, (i) => {
      if (i % 5 === 0) {
        k.ring(red, 0, 0.012, 0, 0.086, 0.027)
        k.oval(0xffca54, 0.052, 0.012, 0, 0.024, 0.018, 0.013)
      } else k.chunk(i % 3 === 0 ? red : 0xffedb6, 0, 0.017, 0, 0.078, 0.054, 0.065)
    })
    if (id === 36) k.at(0.035, 0.069, 0.049, -0.73, () => chili(k), 0, 0, 1.89)
  } else if (id === 37) {
    scatter(k, 29, 0.633, (i) => {
      if (i % 8 === 0) k.at(0, 0.045, 0, 0, () => shrimp(k), 0, 0, 0.55)
      else k.chunk(i % 3 === 0 ? 0xc66823 : 0xf2a338, 0, 0.027, 0, 0.144, 0.102, 0.116)
    })
    spice(k, 0.095, 0.601, 21)
    k.at(0.082, 0.122, 0.032, 0.45, () => chili(k))
  } else {
    scatter(k, 41, 0.719, (i) =>
      k.oval(i % 3 ? 0xfff5cd : 0xffad08, 0, k.vary(0.023), 0, 0.128, 0.092, 0.099),
    )
    k.at(0, 0.087, 0, 0, () =>
      scatter(k, 22, 0.56, () => k.oval(0xffc51a, 0, 0, 0, 0.058, 0.046, 0.042)),
    )
  }
}

function stickyRice(k: Kitchen, square: boolean) {
  if (square) k.chunk(0x86a531, 0, 0.093, 0, 0.497, 0.197, 0.497)
  else k.disk(0x6d991b, 0, 0.085, 0, 0.306, 0.167)
  if (square) k.chunk(0xdbdb71, 0, 0.188, 0, 0.452, 0.035, 0.452)
  else k.disk(0xd1dc71, 0, 0.17, 0, 0.274, 0.048)
  k.oval(0xffcc22, 0, 0.195, 0, 0.173, 0.033, 0.167)
  k.oval(0xb57438, 0, 0.219, 0, 0.098, 0.016, 0.074, 0.36)
  k.oval(0xffdea5, 0.011, 0.232, 0, 0.073, 0.012, 0.025, 0.36)
  for (let i = 0; i < 26; i++) {
    const [x, z] = circle(i * 2.39, 0.213 + k.vary(0.027))
    k.oval(i % 2 ? 0xeaf298 : 0xbabc63, x, square ? 0.205 : 0.194, z, 0.022, 0.01, 0.013, i)
  }
}

const models = new Map<number, Group>()

export function makeDish(id: number) {
  if (!models.has(id)) {
    const k = new Kitchen(id)
    const h = vessel(k, id)
    k.at(0, h, 0, 0, () => {
      if ([5, 6, 7, 24, 25, 26].includes(id)) greensPlate(k, id)
      else if ([8, 9, 10, 27, 28, 29, 30, 31].includes(id)) soup(k, id)
      else if ([11, 12, 36, 37, 38].includes(id)) dips(k, id)
      else if (id >= 32 && id <= 35) pickles(k, id)
      else if (id === 39) {
        for (const x of [-0.265, 0.265])
          for (const z of [-0.265, 0.265]) k.at(x, 0, z, 0, () => stickyRice(k, true))
      } else if (id === 40) {
        for (let i = 0; i < 4; i++) {
          const [x, z] = circle(0.77 + (i * tau) / 4, 0.452)
          k.at(x, 0.008, z, i, () => stickyRice(k, false))
        }
      } else friedPlate(k, id)
    })
    models.set(id, k.finish(true))
  }
  return models.get(id)!.clone()
}

export function makeBite(id: number) {
  if (!models.has(-id)) {
    const k = new Kitchen(id)
    if (id === 1) k.at(0, 0.15, 0, 0, () => steak(k))
    else if (id === 7) cucumber(k)
    else if (id === 4 || id === 14) tofu(k, id === 4)
    else if (id === 18) k.at(0, 0.059, 0, 0, () => shrimp(k))
    else if (id === 17 || id === 19) chicken(k, id === 19)
    else if (id === 39 || id === 40) stickyRice(k, id === 39)
    else if (id === 3) k.at(0, 0, 0, 0, () => omelette(k), 0, 0, 0.354)
    else if (id === 15) k.at(0, 0, 0, 0, () => mackerel(k), 0, 0, 0.49)
    else if (id === 20) k.at(0, 0, 0, 0, () => springRoll(k, false))
    else if (id === 21) k.chunk(0xffdaab, 0, 0.046, 0, 0.354, 0.091, 0.263)
    else if (id === 22) k.chunk(0xedbf90, 0, 0.076, 0, 0.331, 0.154, 0.26)
    else if (id >= 32 && id <= 35) k.oval(0xffebc2, 0, 0.14, 0, 0.17, 0.14, 0.17)
    else if ([5, 6, 24, 25, 26].includes(id)) {
      for (let i = 0; i < 3; i++) k.at(0, 0.028 + i * 0.033, 0, i * 0.53, () => leaf(k, greens[i]))
    } else belly(k, id)
    models.set(-id, k.finish(false))
  }
  return models.get(-id)!.clone()
}

export function disposeDishes() {
  for (const model of models.values()) (model.children[0] as Mesh).geometry.dispose()
  models.clear()
  Kitchen.release()
}
