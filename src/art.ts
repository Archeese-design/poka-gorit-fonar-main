import { coast, coastAt, DOCK, FISHING_GROUNDS, type FishingGround, WORLD } from './game'
import type { TerrainTile } from './terrain'

const point = (x: number, y: number) => [x, y] as const
type Vertex = ReturnType<typeof point>
const coastRenderLimit = Math.max(...coast.map(position => position.y)) + 55

function polygon(ctx: CanvasRenderingContext2D, vertices: Vertex[], color: string) {
  ctx.beginPath()
  ctx.moveTo(...vertices[0])
  for (const v of vertices.slice(1)) ctx.lineTo(...v)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function stroke(ctx: CanvasRenderingContext2D, vertices: Vertex[], color: string, width = 1) {
  ctx.beginPath()
  ctx.moveTo(...vertices[0])
  for (const v of vertices.slice(1)) ctx.lineTo(...v)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string | CanvasGradient) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}

function lantern(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const falloff = ctx.createRadialGradient(x, y, 1, x, y, size)
  falloff.addColorStop(0, '#f5e6c8cc')
  falloff.addColorStop(.23, '#d4a37366')
  falloff.addColorStop(1, '#b88c5a00')
  dot(ctx, x, y, size, falloff)
  dot(ctx, x, y, 3, '#f3e5d0')
}

function house(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, roof: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  // Стены дома — тёмный уголь, но выделяются на фоне воды (#0a1418).
  // Латунное окно — единственный источник тёплого света (в духе Sunless Sea).
  polygon(ctx, [point(-53, 17), point(18, -1), point(69, 29), point(7, 54), point(-49, 45)], '#2a3a44')
  polygon(ctx, [point(-48, -10), point(0, 9), point(45, -9), point(45, 25), point(0, 47), point(-48, 27)], '#3a4a5a')
  polygon(ctx, [point(0, 10), point(45, -9), point(45, 25), point(0, 47)], '#22303a')
  polygon(ctx, [point(-54, -12), point(-11, -43), point(44, -21), point(3, 13)], roof)
  polygon(ctx, [point(3, 13), point(44, -21), point(52, -11), point(3, 18)], '#3a4a4a')
  stroke(ctx, [point(-54, -12), point(-11, -43), point(44, -21), point(3, 13), point(-54, -12)], '#5a6a72a0', 1.2)
  for (let i = 0; i < 5; i++) {
    const d = i * 7
    stroke(ctx, [point(-47 + d, -15 - d * .7), point(9 + d, 8 - d * .78)], '#3a4a5a77')
  }
  // Окно — тёплое латунное свечение изнутри дома, мягко затухающее к стене.
  const wx = 21.5, wy = 24
  const spill = ctx.createRadialGradient(wx, wy, 1, wx, wy, 16)
  spill.addColorStop(0, '#fbf7ecdd')
  spill.addColorStop(.25, '#f5e6c8aa')
  spill.addColorStop(.6, '#d4a37377')
  spill.addColorStop(1, '#5a442a00')
  ctx.fillStyle = spill
  ctx.beginPath()
  ctx.arc(wx, wy, 16, 0, Math.PI * 2)
  ctx.fill()
  polygon(ctx, [point(16, 20), point(27, 15), point(27, 24), point(16, 28)], '#fbf7ec')
  dot(ctx, wx, wy, 2.5, '#fff3d4')
  ctx.restore()
}

function paintFishingGround(ctx: CanvasRenderingContext2D, spot: FishingGround) {
  const { x, y, radius, terrain } = spot
  const tint = spot.rare ? '#6e5f482b' : '#8c7d6624'
  ctx.save()
  ctx.translate(x, y)
  const shoal = ctx.createRadialGradient(0, 0, radius * .12, 0, 0, radius * 1.55)
  shoal.addColorStop(0, tint)
  shoal.addColorStop(1, '#6b5d4800')
  ctx.fillStyle = shoal
  ctx.beginPath()
  ctx.ellipse(0, 0, radius * 1.55, radius * .94, -.18, 0, Math.PI * 2)
  ctx.fill()
  const scale = Math.max(1, radius / 270)
  ctx.scale(scale, scale)

  if (terrain === 'kelp') {
    for (let i = 0; i < 29; i++) {
      const dx = Math.cos(i * 2.83) * (66 + (i * 31) % 88)
      const dy = Math.sin(i * 2.83) * (44 + (i * 13) % 65)
      ctx.strokeStyle = i % 3 ? '#8c7c5e66' : '#ad9f7e55'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(dx, dy)
      ctx.bezierCurveTo(dx - 12, dy - 24, dx + 11, dy - 33, dx - 4, dy - 48)
      ctx.stroke()
      stroke(ctx, [point(dx - 3, dy - 18), point(dx + 13, dy - 27), point(dx + 17, dy - 37)], '#94866e60', 1.4)
    }
  }
  if (terrain === 'wreck') {
    ctx.save()
    ctx.rotate(-.55)
    polygon(ctx, [point(-110, -26), point(-66, -47), point(48, -42), point(95, -8), point(54, 34), point(-62, 29)], '#4a3c2f')
    stroke(ctx, [point(-110, -26), point(-66, -47), point(48, -42), point(95, -8), point(53, 33)], '#b5a37c82', 3)
    for (let i = -63; i <= 59; i += 19) {
      stroke(ctx, [point(i, -34), point(i + 12, -11), point(i + 15, 25)], '#b89e6e57', 4)
    }
    stroke(ctx, [point(-13, -2), point(49, -75), point(108, -96)], '#b89e6e67', 5)
    ctx.restore()
  }
  if (terrain === 'reef' || terrain === 'bank') {
    for (let i = 0; i < 18; i++) {
      const dx = Math.cos(i * 2.65) * (18 + (i * 37) % 161)
      const dy = Math.sin(i * 2.65) * (18 + (i * 19) % 112)
      ctx.save()
      ctx.translate(dx, dy)
      const size = .38 + ((i * 22) % 72) / 100
      ctx.scale(size, size)
      polygon(ctx, [point(-29, 4), point(-14, -14), point(7, -22), point(28, -8), point(24, 14), point(0, 18)],
        terrain === 'reef' ? '#5a4c3a' : '#4d4032')
      polygon(ctx, [point(-29, 4), point(-14, -14), point(7, -22), point(28, -8), point(1, -5)],
        terrain === 'reef' ? '#8a7c5ea0' : '#76685480')
      ctx.restore()
    }
  }
  if (terrain === 'trench') {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.moveTo(-190 + i * 27, 95 + i * 8)
      ctx.bezierCurveTo(-104 + i * 27, -20, 28 + i * 21, 56, 105 + i * 22, -97)
      ctx.strokeStyle = i % 2 ? '#7a6c5430' : '#a89a7622'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }
  ctx.restore()
}

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// World-space hash: одинаковое значение для одной и той же мировой координаты
// независимо от плитки — текстура воды стыкуется без швов (семаless tiling fix).
export function hash2(x: number, y: number) {
  const n = Math.imul(Math.round(x) * 32749 + Math.round(y) * 11257, 1664525) + 1013904223
  return ((n >>> 0) / 4294967296)
}

function smoothstep(t: number) {
  return t * t * (3 - 2 * t)
}

// Значение шума в точке мира — непрерывно через границы ячеек.
function noise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const u = smoothstep(fx)
  const v = smoothstep(fy)
  const a = hash2(ix, iy)
  const b = hash2(ix + 1, iy)
  const c = hash2(ix, iy + 1)
  const d = hash2(ix + 1, iy + 1)
  const ab = a + (b - a) * u
  const cd = c + (d - c) * u
  return ab + (cd - ab) * v
}

// Фрактальный шум (несколько октав) — богатая детализация без повторяющегося узора.
export function fbm(x: number, y: number, octaves = 4) {
  let total = 0
  let frequency = 1
  let amplitude = 1
  let maxValue = 0
  for (let i = 0; i < octaves; i++) {
    total += noise(x * frequency, y * frequency) * amplitude
    maxValue += amplitude
    amplitude *= 0.5
    frequency *= 2
  }
  return total / maxValue
}

// Высота волны в точке мира в момент t — непрерывная world-space функция,
// детерминированная через fbm, без скачков на границах плиток.
// Возвращает примерно [0, 1]: 0 — впадина, 1 — гребень волны.
export function waveHeight(x: number, y: number, t: number): number {
  const low = fbm(x * 0.0012, y * 0.0012 + t * 0.10, 3)
  const mid = fbm(x * 0.0042 + t * 0.34, y * 0.0042 - t * 0.28, 3)
  const high = fbm(x * 0.0105 + t * 0.85, y * 0.0105 - t * 0.72, 2)
  return low * 0.55 + mid * 0.35 + high * 0.10
}

function paintWaterDetails(ctx: CanvasRenderingContext2D, tile: TerrainTile) {
  const cell = 128
  const maxRadius = cell * 0.75
  ctx.save()

  // Extended stochastic procedural texture tiling fix.
  // Перебираем центры вспышек в зоне, расширенной на максимальный радиус
  // за границы плитки, и рисуем каждую вспышку на всех плитках, которые
  // её круг затрагивает. World-space шум детерминирован, поэтому на стыке
  // двух плиток один и тот же элемент отрисовывается одинаково — шва нет.
  const startX = Math.floor((tile.x - maxRadius) / cell) * cell
  const startY = Math.floor((tile.y - maxRadius) / cell) * cell
  const endX = tile.x + tile.width + maxRadius
  const endY = tile.y + tile.height + maxRadius
  const right = tile.x + tile.width
  const bottom = tile.y + tile.height

  // Светлые пятна и ряби на водной глади — круглые теловые пятна, мягко затихающие к краям.
  // Позиции и варианты цвета определяются фрактальным шумом мира, а не фиксированной сеткой,
  // поэтому узор не повторяется плитка в плитку.
  for (let cy = startY; cy <= endY; cy += cell) {
    for (let cx = startX; cx <= endX; cx += cell) {
      const jx = cx + (fbm(cx * 0.0025, cy * 0.0025, 3) - 0.5) * 26
      const jy = cy + (fbm(cx * 0.0025 + 997, cy * 0.0025 + 997, 3) - 0.5) * 26

      const detail = fbm(jx * 0.0045, jy * 0.0045, 3)
      if (detail < 0.30) continue

      const radius = cell * (0.30 + detail * 0.45)
      // Отсекаем вспышки, которые не затрагивают эту плитку.
      if (jx + radius < tile.x || jx - radius > right ||
          jy + radius < tile.y || jy - radius > bottom) continue

      const glow = ctx.createRadialGradient(jx, jy, cell * 0.06, jx, jy, radius)
      const t = detail
      if (t < 0.55) {
        glow.addColorStop(0, '#3a6a7f44')
        glow.addColorStop(0.45, '#2a4a5722')
        glow.addColorStop(1, '#05101400')
      } else if (t < 0.80) {
        glow.addColorStop(0, '#3a6a7f33')
        glow.addColorStop(0.45, '#2a4a5711')
        glow.addColorStop(1, '#05101400')
      } else {
        glow.addColorStop(0, '#3a6a7f55')
        glow.addColorStop(0.45, '#2a4a5722')
        glow.addColorStop(1, '#05101400')
      }
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(jx, jy, radius, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.restore()
}

export function paintWorld(tile: TerrainTile) {
  const inside = (x: number, y: number, margin: number) => x > tile.x - margin && x < tile.x + tile.width + margin &&
    y > tile.y - margin && y < tile.y + tile.height + margin

  // World-space стопы глубины воды: цвет на абсолютной world-y (доли от WORLD.height).
  // Градиент не перезапускается на каждой плитке — цвет зависит только от world-y,
  // поэтому низ плитки N совпадает с верхом плитки N+1, шва на границах нет.
  const depthStops = [
    { frac: 0, color: [5, 16, 20] },       // #051014
    { frac: 0.35, color: [10, 26, 30] },   // #0a1a1e
    { frac: 0.7, color: [21, 42, 50] },    // #152a32
    { frac: 1, color: [26, 58, 58] },      // #1a3a3a
  ]

  function toHex(r: number, g: number, b: number): string {
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
  }

  // Цвет глубины воды в точке world-y — непрерывно по всей высоте мира.
  function depthColorAt(worldY: number): string {
    const t = Math.max(0, Math.min(1, worldY / WORLD.height))
    for (let i = 0; i < depthStops.length - 1; i++) {
      const a = depthStops[i]
      const b = depthStops[i + 1]
      if (t >= a.frac && t <= b.frac) {
        const local = (t - a.frac) / (b.frac - a.frac)
        return toHex(
          Math.round(a.color[0] + (b.color[0] - a.color[0]) * local),
          Math.round(a.color[1] + (b.color[1] - a.color[1]) * local),
          Math.round(a.color[2] + (b.color[2] - a.color[2]) * local)
        )
      }
    }
    const last = depthStops[depthStops.length - 1]
    return toHex(last.color[0], last.color[1], last.color[2])
  }

  // —— Нижний слой: вода с глубиной (темнее в глубине, светлее у берега) ——
  const water = document.createElement('canvas')
  water.width = tile.width
  water.height = tile.height
  const wctx = water.getContext('2d')!
  wctx.translate(-tile.x, -tile.y)

  // Базовая глубина: очень темная вода у дна, слегка светлее к поверхности.
  // Градиент привязан к абсолютным world-y — непрерывен через границы плиток (швов нет).
  const deep = wctx.createLinearGradient(0, 0, 0, tile.height)
  const depthSteps = 6
  for (let i = 0; i <= depthSteps; i++) {
    const p = i / depthSteps
    const worldY = tile.y + p * tile.height
    deep.addColorStop(p, depthColorAt(worldY))
  }
  wctx.fillStyle = deep
  wctx.fillRect(tile.x, tile.y, tile.width, tile.height)

  // Подводная глубина — сплошная fbm-текстура (связная, без отдельных кругов).
  // fbm вычисляется для каждого пикселя в полосе глубины: низкие значения =
  // тёмные впадины/траншеи, высокие — светлые рифы. Пятна перетекают друг в
  // друга, образуя непрерывный узел. Координаты абсолютные (world-space),
  // поэтому узор стыкуется между соседними плитками без швов.
  // trenchBias > 0 растягивает узор по x — вытянутые каналы (тренчи).
  function parseHex(h: string): [number, number, number] {
    const c = h.slice(1)
    return [
      parseInt(c.slice(0, 2), 16),
      parseInt(c.slice(2, 4), 16),
      parseInt(c.slice(4, 6), 16)
    ]
  }

  // К какому из 3 уровней относится абсолютная world-y.
  function depthBand(worldY: number): number {
    const t = Math.max(0, Math.min(1, worldY / WORLD.height))
    if (t < 1 / 3) return 1
    if (t < 2 / 3) return 2
    return 3
  }

  // Один уровень глубины: сплошное fbm-поле, цвет пикселя от colorDark (дно/впадина)
  // к colorLight (хребет/риф) через smoothstep. Заливается весь диапазон полосы,
  // поэтому текстура связная, а не набор разрозненных кругов.
  function paintDepthField(band: number, freq: number, octaves: number,
                           colorDark: string, colorLight: string,
                           alphaBase: number, trenchBias: number = 0) {
    const width = tile.width
    const height = tile.height
    const imageData = wctx.createImageData(width, height)
    const data = imageData.data
    const startX = tile.x
    const startY = tile.y
    const dark = parseHex(colorDark)
    const light = parseHex(colorLight)
    const dr = light[0] - dark[0]
    const dg = light[1] - dark[1]
    const db = light[2] - dark[2]
    const alpha = Math.round(alphaBase * 255)

    for (let py = startY; py < startY + height; py++) {
      if (depthBand(py) !== band) continue
      const row = (py - startY) * width
      const fy = py * freq
      for (let px = startX; px < startX + width; px++) {
        const d = fbm(px * freq, fy + trenchBias * px * 0.0003, octaves)
        const s = smoothstep(d)
        const idx = (row + px - startX) * 4
        data[idx] = dark[0] + dr * s
        data[idx + 1] = dark[1] + dg * s
        data[idx + 2] = dark[2] + db * s
        data[idx + 3] = alpha
      }
    }
    wctx.putImageData(imageData, 0, 0)
  }

  // Уровень 1 — поверхность у корабля: светлый связный рельеф.
  paintDepthField(1, 0.0016, 3, '#051014', '#2a4a57', 0.10)

  // Уровень 2 — средняя глубина: переходная зона.
  paintDepthField(2, 0.0010, 3, '#051014', '#152a32', 0.12)

  // Уровень 3 — глубина: тёмный, впадины/тренчи — анизотропия fbm растягивает в каналы.
  paintDepthField(3, 0.0006, 4, '#020608', '#0a1a1e', 0.15, 1.0)

  const right = tile.x + tile.width
  const bottom = tile.y + tile.height

  // Рифы — светлые возвышения только в прибрежной зоне (уровень 1).
  {
    const cell = 100
    const radius = cell * 1.0
    const startX = Math.floor((tile.x - radius) / cell) * cell
    const startY = Math.floor((tile.y - radius) / cell) * cell
    const endX = tile.x + tile.width + radius
    const endY = tile.y + tile.height + radius
    wctx.save()
    wctx.globalAlpha = 0.09
    for (let cy = startY; cy <= endY; cy += cell) {
      for (let cx = startX; cx <= endX; cx += cell) {
        if (depthBand(cy) !== 1) continue
        const shoreY = coastAt(cx)
        const depthFromShore = Math.max(0, cy - shoreY)
        if (depthFromShore > 400) continue
        const d = fbm(cx * 0.002, cy * 0.002, 3)
        if (d < 0.45) continue
        if (cx + radius < tile.x || cx - radius > right ||
            cy + radius < tile.y || cy - radius > bottom) continue
        const grad = wctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius)
        const aHex = Math.round(d * 120).toString(16).padStart(2, '0')
        grad.addColorStop(0, '#3a6a7f' + aHex)
        grad.addColorStop(1, '#1a3a3a00')
        wctx.fillStyle = grad
        wctx.beginPath()
        wctx.arc(cx, cy, radius, 0, Math.PI * 2)
        wctx.fill()
      }
    }
    wctx.restore()
  }

  // Мелководье у берега — стохастические пятна глубины вместо сетки.
  // Центры, размер и яркость берутся из world-space hash2 (детерминированно),
  // поэтому узор не выглядит как решётка и стыкуется между плитками без швов.
  // Игра на Canvas 2D (без WebGL-шейдеров), поэтому «Shader Stochastic»
  // реализуется как стохастическая процедурная текстура.
  if (tile.y < coastRenderLimit) {
    const cell = 160
    const maxRadius = cell * 0.85 * 3
    const startX = Math.floor((tile.x - maxRadius) / cell) * cell
    const startY = Math.floor((tile.y - maxRadius) / cell) * cell
    const endX = tile.x + tile.width + maxRadius
    const endY = tile.y + tile.height + maxRadius
    const right = tile.x + tile.width
    const bottom = tile.y + tile.height

    const spots: { x: number; y: number; r: number; a: number; order: number }[] = []

    for (let cy = startY; cy <= endY; cy += cell) {
      for (let cx = startX; cx <= endX; cx += cell) {
        // Случайное количество кругов в ячейке (0..2), детерминировано.
        const count = Math.floor(hash2(cx * 131 + 7, cy * 173 + 11) * 3)
        for (let s = 0; s < count; s++) {
          const sx = hash2(cx * 97 + s * 31 + 1, cy * 89 + s * 23 + 1)
          const sy = hash2(cx * 97 + s * 31 + 2, cy * 89 + s * 23 + 2)
          const rx = cx + sx * cell
          const ry = cy + sy * cell
          // Привязка к берегу.
          const shoreY = coastAt(rx)
          const depthFromShore = Math.max(0, ry - shoreY)
          const nearShore = Math.max(0, 1 - depthFromShore / 300)
          if (nearShore <= 0.05) continue
          // Наличие и выраженность — фрактальный шум.
          const n = fbm(rx * 0.0018, ry * 0.0018, 3)
          if (n < 0.28) continue
          const radius = cell * (0.25 + n * 0.5 + nearShore * 0.35) * 3
          if (rx + radius < tile.x || rx - radius > right ||
              ry + radius < tile.y || ry - radius > bottom) continue
          const alpha = nearShore * (0.10 + n * 0.16) * (1 - depthFromShore / 500)
          spots.push({
            x: rx,
            y: ry,
            r: radius,
            a: alpha,
            order: hash2(rx * 131 + 5, ry * 173 + 5)
          })
        }
      }
    }

    // Рисуем в случайном (детерминированном) порядке — убирает ощущение прохода по сетке.
    spots.sort((a, b) => a.order - b.order)

    for (const s of spots) {
      const g = wctx.createRadialGradient(s.x, s.y, s.r * 0.25, s.x, s.y, s.r)
      const aHex = Math.round(s.a * 200).toString(16).padStart(2, '0')
      g.addColorStop(0, `#3a6a7f${aHex}`)
      g.addColorStop(1, '#2a4a5700')
      wctx.fillStyle = g
      wctx.beginPath()
      wctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      wctx.fill()
    }
  }

  paintWaterDetails(wctx, tile)

  // —— Верхний слой: только суша (прозрачный фон) ——
  const land = document.createElement('canvas')
  land.width = tile.width
  land.height = tile.height
  const lctx = land.getContext('2d')!
  lctx.translate(-tile.x, -tile.y)

  if (tile.y < coastRenderLimit) {
    const random = seededRandom(1416)
    for (const [offset, color, size] of [[47, '#1a3a3a22', 5], [27, '#2a4a572a', 3], [13, '#152a3233', 2]] as const) {
      stroke(lctx, coast.map(p => point(p.x, p.y + offset)), color, size)
    }
    const shoreline = coast.map(p => point(p.x, p.y))
    polygon(lctx, [point(0, 0), point(WORLD.width, 0), ...[...shoreline].reverse()], '#1a2a2e')
    polygon(lctx, [point(0, 0), point(WORLD.width, 0), ...[...shoreline].reverse().map(([x, y]) => point(x, y - 24))], '#152a32')
    stroke(lctx, shoreline, '#2a4a57', 3)
    stroke(lctx, shoreline.map(([x, y]) => point(x, y - 8)), '#1a3a3a', 6)
    stroke(lctx, coast.map(({ x, y }) => point(x, y - 93)), '#2a4a57', 13)
    stroke(lctx, coast.map(({ x, y }) => point(x, y - 93)), '#152a32', 10)
    stroke(lctx, [point(450, 248), point(441, 278), point(443, 345)], '#2a4a57', 13)
    for (let i = 0; i < 1080; i++) {
      const x = random() * WORLD.width
      const y = random() * (coastAt(x) - 12)
      const width = 2 + random() * 9
      if (!inside(x, y, 13)) continue
      lctx.fillStyle = i % 3 ? '#2a4a5724' : '#0a141847'
      lctx.fillRect(x, y, width, 1.6)
    }

    for (let i = 0; i < 325; i++) {
      const x = random() * WORLD.width
      const y = random() * Math.max(6, coastAt(x) - 142)
      const r = 8 + random() * 18
      if (!inside(x, y, 38)) continue
      dot(lctx, x + 6, y + 7, r, '#0f1e24a3')
      dot(lctx, x, y, r, i % 3 ? '#2a4a57' : '#1a3a3a')
      dot(lctx, x - r * .28, y - r * .25, r * .72, i % 3 ? '#3a5a62' : '#2a4a57')
    }
    house(lctx, 149, 233, 1.03, '#2a3a32')
    house(lctx, 265, 185, .93, '#24342c')
    house(lctx, 360, 267, .81, '#2a3a34')
    house(lctx, 575, 226, 1.18, '#2a3a32')
    house(lctx, 696, 163, .92, '#24342c')
    house(lctx, 778, 216, .73, '#2a3a32')
    house(lctx, 935, 130, 1, '#24342c')
    house(lctx, 1068, 182, .74, '#24342c')
    house(lctx, 1255, 99, .92, '#2a3a32')

    lctx.fillStyle = '#1a2a2e98'
    lctx.fillRect(423, 346, 44, 112)
    lctx.fillRect(391, 425, 122, 34)
    lctx.fillStyle = '#2a3a32'
    lctx.fillRect(419, 337, 40, 104)
    lctx.fillRect(390, 421, 119, 29)
    for (let i = 0; i < 11; i++) {
      stroke(lctx, [point(420, 343 + i * 7), point(458, 343 + i * 7)], '#4a6a7265')
    }
    for (let x = 398; x < 509; x += 9) stroke(lctx, [point(x, 422), point(x, 449)], '#3a5a6267')
    lctx.strokeStyle = '#4a6a72'
    lctx.lineWidth = 1
    lctx.strokeRect(419.5, 337.5, 39, 83)
    lctx.strokeRect(390.5, 421.5, 118, 28)
    for (const [x, y] of [[394, 426], [504, 427], [395, 447], [504, 446], [420, 343], [456, 343]]) {
      dot(lctx, x, y, 4, '#0a1418')
      dot(lctx, x - 1, y - 1, 2, '#6a8a92')
    }
    lantern(lctx, 438, 347, 67)
    lantern(lctx, 502, 425, 56)
    lantern(lctx, 339, 307, 37)
    lantern(lctx, 611, 268, 36)

  }

  // These rocks distinguish the shallows near the village.
  for (const [x, y, s] of [[1180, 668, 1], [1235, 712, .7], [1249, 752, .55], [904, 732, .72], [1171, 643, .61]]) {
    lctx.save()
    lctx.translate(x, y)
    lctx.scale(s, s)
    polygon(lctx, [point(-25, 3), point(-13, -16), point(4, -21), point(21, -12), point(25, 6), point(9, 12)], '#1a2422')
    polygon(lctx, [point(-25, 3), point(-13, -16), point(4, -21), point(17, -12), point(8, -5)], '#2a4a57')
    stroke(lctx, [point(-34, 10), point(-18, 14), point(4, 17), point(28, 11)], '#3a5a6280', 2)
    lctx.restore()
  }
  for (const ground of FISHING_GROUNDS) if (inside(ground.x, ground.y, ground.radius * 1.8)) paintFishingGround(lctx, ground)

  return { water, land }
}

export function lightTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 420
  const ctx = canvas.getContext('2d')!
  const glow = ctx.createRadialGradient(210, 210, 2, 210, 210, 210)
  glow.addColorStop(0, '#fff3d4b8')
  glow.addColorStop(.16, '#ffeab264')
  glow.addColorStop(.42, '#eacb8635')
  glow.addColorStop(.69, '#cfa06c15')
  glow.addColorStop(1, '#eec97e00')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 420, 420)
  return canvas
}

export function boatTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 74
  canvas.height = 110
  const ctx = canvas.getContext('2d')!
  ctx.translate(37, 55)
  function hull(inset: number, color: string, edge: string) {
    ctx.beginPath()
    ctx.moveTo(0, -43 + inset)
    ctx.bezierCurveTo(-23 + inset, -24, -24 + inset, 15, -19 + inset, 34 - inset)
    ctx.quadraticCurveTo(0, 43 - inset, 19 - inset, 34 - inset)
    ctx.bezierCurveTo(24 - inset, 15, 23 - inset, -24, 0, -43 + inset)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = edge
    ctx.stroke()
  }
  hull(0, '#4a3f33', '#d9c186')
  hull(5, '#8c6f46', '#ab895e')
  for (const x of [-8, 0, 8]) stroke(ctx, [point(0, -29), point(x, -5), point(x, 33)], '#665542', .9)
  for (const y of [-8, 12, 26]) stroke(ctx, [point(-15, y), point(15, y)], '#c9a878', 3)
  dot(ctx, 0, 6, 8, '#2c2218')
  dot(ctx, -1, 4, 4, '#7f6f5a')
  ctx.fillStyle = '#544537'
  ctx.fillRect(-8, 19, 16, 13)
  ctx.strokeStyle = '#d1b48c'
  ctx.strokeRect(-8, 19, 16, 13)
  lantern(ctx, 0, -24, 22)
  return canvas
}
