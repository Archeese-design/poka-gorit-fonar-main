import Phaser from 'phaser'
import { boatTexture, lightTexture, paintWorld, fbm, hash2, waveHeight } from './art'
import { coast, FISH, FISHING_GROUNDS, lanternSight, LIGHT_SECONDS, Night, readProgress, TOP_SPEED, WORLD } from './game'
import { terrainRange, terrainTile } from './terrain'
import { Interface } from './ui'
import { LanternVisibility } from './visibility'
import './style.css'

const night = new Night()
try {
  Object.assign(night, readProgress(window.localStorage))
} catch {
  // The game still runs where the browser blocks persistent storage.
}

const ui = new Interface(night, () => {
  const { order, money, landed } = night
  try {
    window.localStorage.setItem('lantern-night-v1', JSON.stringify({ order, money, landed }))
  } catch {
    // Progress can still be used throughout the current page session.
  }
})

class Water extends Phaser.Scene {
  private position = { x: 490, y: 407 }
  private ripples!: Phaser.GameObjects.Graphics
  private waterOverlay!: Phaser.GameObjects.Graphics
  private glow!: Phaser.GameObjects.Image
  private boat!: Phaser.GameObjects.Image
  private terrainBounds: ReturnType<typeof terrainRange> | undefined
  private terrain = new Map<string, { column: number; row: number; waterImage: Phaser.GameObjects.Image; landImage: Phaser.GameObjects.Image }>()
  private visibility = new LanternVisibility()
  private timePassed = 0
  private wasHidden = false

  constructor() {
    super('water')
  }

  create() {
    this.textures.addCanvas('boat', boatTexture())
    this.textures.addCanvas('lantern-glow', lightTexture())
    this.glow = this.add.image(0, 0, 'lantern-glow').setAlpha(.82)
    this.ripples = this.add.graphics()
    this.waterOverlay = this.add.graphics().setDepth(-1.5)
    this.boat = this.add.image(night.boat.x, night.boat.y, 'boat').setScale(.78)
    this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height)
    this.resize()
    this.scale.on('resize', this.resize, this)
    this.fadeOutSplash()
  }

  private fadeOutSplash() {
    const splash = document.getElementById('splash')
    if (!splash) return
    // Даем игре отрисовать первый кадр, затем плавно убираем заставку.
    this.time.delayedCall(250, () => {
      splash.classList.add('fade-out')
      setTimeout(() => {
        splash.remove()
      }, 1150)
    })
  }

  private resize() {
    const camera = this.cameras.main
    camera.setZoom(Math.min(1.16, Math.max(.66, camera.width / 1000)))
    camera.centerOn(this.position.x, this.position.y)
    this.loadTerrain(camera, camera.clampX(camera.scrollX), camera.clampY(camera.scrollY))
  }

  private loadTerrain(camera: Phaser.Cameras.Scene2D.Camera, scrollX: number, scrollY: number) {
    const left = scrollX + (camera.width - camera.width / camera.zoom) / 2
    const top = scrollY + (camera.height - camera.height / camera.zoom) / 2
    const range = terrainRange({ left, top, right: left + camera.width / camera.zoom,
      bottom: top + camera.height / camera.zoom }, WORLD)
    const previous = this.terrainBounds
    if (previous && range.left === previous.left && range.top === previous.top &&
        range.right === previous.right && range.bottom === previous.bottom) return
    this.terrainBounds = range

    for (const [key, tile] of this.terrain) {
      if (tile.column < range.left || tile.column > range.right || tile.row < range.top || tile.row > range.bottom) {
        tile.waterImage.destroy()
        tile.landImage.destroy()
        this.textures.remove(key + '-water')
        this.textures.remove(key + '-land')
        this.terrain.delete(key)
      }
    }
    for (let row = range.top; row <= range.bottom; row++) {
      for (let column = range.left; column <= range.right; column++) {
        const key = 'shore-' + column + '-' + row
        if (this.terrain.has(key)) continue
        const tile = terrainTile(column, row, WORLD)
        const { water, land } = paintWorld(tile)
        this.textures.addCanvas(key + '-water', water)
        this.textures.addCanvas(key + '-land', land)
        const waterImage = this.add.image(tile.x, tile.y, key + '-water').setOrigin(0).setDepth(-2)
        const landImage = this.add.image(tile.x, tile.y, key + '-land').setOrigin(0).setDepth(-1)
        this.terrain.set(key, { column, row, waterImage, landImage })
      }
    }
  }

  update(_now: number, delta: number) {
    if (document.hidden) {
      this.wasHidden = true
      return
    }
    const dt = this.wasHidden ? 0 : Math.min(delta / 1000, .12)
    this.wasHidden = false
    this.timePassed += dt
    const { horizontal, vertical, held } = ui.motion()
    night.update(dt, horizontal, vertical, held)
    this.draw(dt)
    ui.tick()
  }

  private draw(dt: number) {
    const { boat, phase } = night
    const onLand = phase === 'intro' || phase === 'village'
    const easing = 1 - Math.exp(-3.8 * dt)
    const forwardX = Math.sin(boat.angle)
    const forwardY = -Math.cos(boat.angle)
    const lookAhead = lanternSight(night.light).forward * .22
    const aimX = onLand ? 490 : boat.x + forwardX * lookAhead + boat.vx * .14
    const aimY = onLand ? 407 : boat.y + forwardY * lookAhead * .84 + boat.vy * .14 + 34
    this.position.x += (aimX - this.position.x) * easing
    this.position.y += (aimY - this.position.y) * easing
    const camera = this.cameras.main
    camera.centerOn(this.position.x, this.position.y)

    const bowX = boat.x + forwardX * 18
    const bowY = boat.y + forwardY * 18
    const t = this.timePassed
    const bob = (waveHeight(boat.x, boat.y + 10, t) - 0.5) * 6
    const sternX = boat.x - forwardX * 14
    const sternY = boat.y - forwardY * 14
    const tilt = (waveHeight(bowX, bowY, t) - waveHeight(sternX, sternY, t)) * 0.35
    this.boat.setPosition(boat.x, boat.y + bob).setRotation(boat.angle + tilt)
    const level = onLand ? .8 : night.light / LIGHT_SECONDS
    const flicker = night.light <= 12 ? .61 + Math.sin(this.timePassed * 22) * .16 : .94
    this.glow.setVisible(phase !== 'lost').setPosition(bowX, bowY + bob)
      .setScale(.34 + .54 * level).setAlpha((.37 + .53 * level) * flicker)
    const halfWidth = camera.width / 2
    const halfHeight = camera.height / 2
    const scrollX = camera.clampX(camera.scrollX)
    const scrollY = camera.clampY(camera.scrollY)
    this.loadTerrain(camera, scrollX, scrollY)
    this.animateWaterFX(dt, bowX, bowY)
    const screenX = halfWidth + (boat.x - scrollX - halfWidth) * camera.zoom
    const screenY = halfHeight + (boat.y + bob - scrollY - halfHeight) * camera.zoom
    this.visibility.draw(camera.width, camera.height, screenX, screenY, boat.angle, camera.zoom, onLand ? undefined : night.light)

    const g = this.ripples
    g.clear()
    const pulse = (this.timePassed * .58) % 1
    if (night.atSea) this.drawSplashes(g)
    this.drawWake(g)

    const castTarget = night.castTarget
    if (castTarget) {
      const floatX = castTarget.x
      const floatY = castTarget.y + (phase === 'bite' ? Math.sin(this.timePassed * 15) * 5 : bob)
      g.lineStyle(1.2, 0xd1cbb0, .9)
      g.beginPath()
      g.moveTo(bowX, bowY)
      for (let step = 1; step <= 12; step++) {
        const t = step / 12
        g.lineTo(bowX + (floatX - bowX) * t, bowY + (floatY - bowY) * t - Math.sin(t * Math.PI) * 15)
      }
      g.strokePath()
      const rare = night.hookedFish && FISH[night.hookedFish].difficulty === 'legendary'
      g.fillStyle(rare ? 0xe7b2fc : phase === 'bite' ? 0xffaa8e : 0xf5cd93, 1)
      g.fillCircle(floatX, floatY, phase === 'bite' ? 5 : 3.5)
      g.lineStyle(1.1, 0xd2e4ca, .48 - pulse * .34)
      g.strokeEllipse(floatX, floatY, 13 + 30 * pulse, 7 + 17 * pulse)
    }
  }

  private drawSplashes(graphics: Phaser.GameObjects.Graphics) {
    const boat = night.boat
    for (const [index, ground] of FISHING_GROUNDS.entries()) {
      if (Math.hypot(boat.x - ground.x, boat.y - ground.y) > ground.radius + 510) continue
      for (let i = 0; i < 5; i++) {
        const clock = this.timePassed * .64 + i * .46 + index * .77
        const progress = clock % 1
        if (progress > .51) continue
        const age = progress / .51
        const angle = i * 2.4 + Math.floor(clock) * .83
        const distance = ground.radius * (.14 + i * .14)
        const x = ground.x + Math.cos(angle) * distance
        const y = ground.y + Math.sin(angle) * distance * .76
        graphics.lineStyle(1.35, 0xb1d1c5, (1 - age) * .66)
        graphics.strokeEllipse(x, y, 7 + age * 36, 4 + age * 17)
        if (age < .28) {
          graphics.fillStyle(0xd1e5d4, (1 - age * 3) * .86)
          graphics.fillCircle(x - 4, y - 4 - age * 14, 1.7)
          graphics.fillCircle(x + 3, y - 7 - age * 9, 1.2)
        }
      }
    }
  }

  private drawWake(graphics: Phaser.GameObjects.Graphics) {
    const b = night.boat
    if (night.phase === 'lost') return
    const speed = Math.hypot(b.vx, b.vy) / TOP_SPEED
    if (speed < .07) {
      graphics.lineStyle(1, 0x91bfb2, .16)
      graphics.strokeEllipse(b.x, b.y + 7, 80 + Math.sin(this.timePassed * 2) * 5, 39)
      return
    }
    const aftX = -Math.sin(b.angle)
    const aftY = Math.cos(b.angle)
    const crossX = aftY
    const crossY = -aftX
    for (const side of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const offset = 18 + (i + (this.timePassed * 10) % 1) * 7.5
        const span = side * (14 + i * 2.6)
        const x = b.x + aftX * offset + crossX * span
        const y = b.y + aftY * offset + crossY * span
        graphics.lineStyle(1.2, 0xbad1ba, (1 - i / 10) * speed * .68)
        graphics.lineBetween(x, y, x + aftX * 9 + crossX * side * 3, y + aftY * 9 + crossY * side * 3)
      }
    }
  }

  /** Все анимированные водные эффекты на одном оверлейном слое (глубина -1.5),
   *  между водой (-2) и сушей (-1): пена у берега, блики на волнах,
   *  переливы фонаря, wabbling-сетка, рипплы от лодки и подводная глубина.
   *  Один clear() на весь слой — статичные плитки воды и суши не перерисовываются. */
  private animateWaterFX(dt: number, bowX: number, bowY: number) {
    const g = this.waterOverlay
    g.clear()
    if (!night.atSea || night.phase === 'lost') return

    const t = this.timePassed
    const camera = this.cameras.main
    const z = camera.zoom
    const sx = camera.scrollX
    const sy = camera.scrollY
    const vw = camera.width / z
    const vh = camera.height / z

    this.animateFoam(g, t, sx, sy, vw, vh)
    this.animateGlints(g, t, sx, sy, vw, vh)
    this.animateLanternReflection(g, bowX, bowY, t)
    this.animateWabble(g, t, sx, sy, vw, vh, z)
    this.animateBoatRipples(g, t)
    this.animateDepth(g, t, sx, sy, vw, vh, z)
  }

  /** Анимированная пена у берега — короткие штрихи вдоль линии берега,
   *  плывущие вдоль кромки с пульсирующей прозрачностью. Цвет #b1d1c5 уже
   *  используется игрой (всплески); только alpha меняется. */
  private animateFoam(g: Phaser.GameObjects.Graphics, t: number, sx: number, sy: number, vw: number, vh: number) {
    const pad = 140
    for (let i = 0; i < coast.length - 1; i++) {
      const ax = coast[i].x
      const ay = coast[i].y
      const bx = coast[i + 1].x
      const by = coast[i + 1].y
      if (bx < sx - pad || ax > sx + vw + pad) continue
      const dx = bx - ax
      const dy = by - ay
      const len = Math.hypot(dx, dy)
      const tx = dx / len
      const ty = dy / len
      const nx = -ty
      const ny = tx
      const steps = Math.max(2, Math.floor(len / 9))
      for (let s = 0; s <= steps; s++) {
        const u = s / steps
        const x = ax + dx * u
        const y = ay + dy * u
        if (x < sx - pad || x > sx + vw + pad) continue
        // Пена плывёт вдоль берега: сдвиг штриха зависит от world-x и времени.
        const drift = Math.sin(x * 0.018 + t * 2.4) * 8
        const cx = x + tx * drift
        const cy = y + ty * drift + ny * 6
        const beat = (Math.sin(x * 0.04 + t * 1.8) + 1) / 2
        const alpha = Math.min(0.45, (0.12 + beat * 0.30) * (0.7 + Math.sin(t * 5 + x * 0.1) * 0.3))
        const length = 5 + Math.sin(x * 0.05 + t * 1.3) * 4
        g.lineStyle(1.4, 0xb1d1c5, alpha)
        g.beginPath()
        g.moveTo(cx - tx * length * 0.5, cy - ty * length * 0.5)
        g.lineTo(cx + tx * length * 0.5, cy + ty * length * 0.5)
        g.strokePath()
      }
    }
  }

  /** Блики света на волнах — короткие штрихи на ячейках сетки visible зоны,
   *  позиции и направление детерминированы через hash2/fbm world-координат,
   *  alpha пульсирует со временем. */
  private animateGlints(g: Phaser.GameObjects.Graphics, t: number, sx: number, sy: number, vw: number, vh: number) {
    const cell = 52
    const x0 = Math.floor((sx - cell) / cell) * cell
    const x1 = sx + vw + cell
    const y0 = Math.floor((sy - cell) / cell) * cell
    const y1 = sy + vh + cell
    const tt = t * 1.7
    for (let cy = y0; cy <= y1; cy += cell) {
      for (let cx = x0; cx <= x1; cx += cell) {
        if (hash2(cx * 131 + 7, cy * 173 + 11 + Math.floor(tt)) < 0.70) continue
        const strength = fbm(cx * 0.0028 + tt * 0.4, cy * 0.0028 - tt * 0.3, 2)
        if (strength < 0.52) continue
        const angle = Math.atan2(Math.sin(cx * 0.014 + tt), Math.cos(cy * 0.014 - tt))
        const length = 8 + strength * 15
        const alpha = (0.06 + (strength - 0.52) * 0.26) * (0.5 + Math.sin(t * 5.5 + cx * 0.03 + cy * 0.03) * 0.5)
        g.lineStyle(1.5, 0x3a6a7f, alpha)
        g.beginPath()
        g.moveTo(cx, cy)
        g.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length)
        g.strokePath()
      }
    }
  }

  /** Переливы от фонаря лодки на поверхности воды — мягкое пятно и
   *  расширяющиеся эллипсы-рипплы у носа. Цвета #f5e6c8 / #d4a373 уже есть
   *  в текстурах фонаря; работают только через низкую alpha. */
  private animateLanternReflection(g: Phaser.GameObjects.Graphics, bowX: number, bowY: number, t: number) {
    const light = night.light
    if (light <= 0) return
    const level = light / LIGHT_SECONDS
    const flicker = light <= 12 ? 0.72 + Math.sin(t * 14) * 0.18 : 0.92
    const radius = 24 + Math.sin(t * 3.2) * 5

    g.fillStyle(0xf5e6c8, 0.055 * level * flicker)
    g.beginPath()
    g.arc(bowX, bowY + 12, radius, 0, Math.PI * 2)
    g.fill()

    for (let r = 1; r <= 3; r++) {
      const age = (t * 1.1 + r * 0.85) % 1
      const ringRadius = radius * (0.45 + age * 1.9)
      const alpha = (1 - age) * 0.11 * level * flicker
      g.lineStyle(1.5, 0xd4a373, alpha)
      g.strokeEllipse(bowX, bowY + 14, ringRadius, ringRadius * 0.55)
    }
  }

  /** Wabbling-сетка — извилистые линии водной глади, медленно текущие под лодкой. */
  private animateWabble(g: Phaser.GameObjects.Graphics, t: number, sx: number, sy: number, vw: number, vh: number, z: number) {
    const cell = 120
    const amp = 3
    const freq = 0.022
    const speed = 0.75

    g.lineStyle(1.0, 0x3a6a7f, 0.18)

    const y0 = Math.floor((sy - cell) / cell) * cell
    const y1 = sy + vh + cell
    for (let y = y0; y <= y1; y += cell) {
      const phase = y * 0.014 + t * speed
      g.beginPath()
      let x = sx - cell
      g.moveTo(x, y + Math.sin(x * freq + phase) * amp)
      for (let nx = x + cell; nx <= sx + vw + cell; nx += cell) {
        g.lineTo(nx, y + Math.sin(nx * freq + phase) * amp)
      }
      g.strokePath()
    }

    const x0 = Math.floor((sx - cell) / cell) * cell
    const x1 = sx + vw + cell
    for (let x = x0; x <= x1; x += cell) {
      const phase = x * 0.014 + t * speed
      g.beginPath()
      let y = sy - cell
      g.moveTo(x + Math.sin(y * freq + phase) * amp, y)
      for (let ny = y + cell; ny <= sy + vh + cell; ny += cell) {
        g.lineTo(x + Math.sin(ny * freq + phase) * amp, ny)
      }
      g.strokePath()
    }
  }

  /** Рипплы от движения лодки и тихая пульсация под корпусом. */
  private animateBoatRipples(g: Phaser.GameObjects.Graphics, t: number) {
    const b = night.boat
    const boatSpeed = Math.hypot(b.vx, b.vy)
    if (boatSpeed > 0.06) {
      const forwardX = Math.sin(b.angle)
      const forwardY = -Math.cos(b.angle)
      const bowX = b.x + forwardX * 18
      const bowY = b.y + forwardY * 18
      for (let r = 0; r < 3; r++) {
        const age = (t * 0.85 + r * 0.9) % 1
        const radius = 22 + age * 140
        const alpha = (1 - age) * 0.5
        g.lineStyle(1.2, 0x2a4a57, alpha)
        g.strokeEllipse(bowX, bowY + 10, radius * 1.5, radius * 0.78)
      }
    }
    const breathing = Math.sin(t * 2.5) * 0.35 + 0.65
    g.lineStyle(1.4, 0x2a4a57, 0.16 * breathing)
    g.strokeEllipse(b.x, b.y + 14, 44 + Math.sin(t * 1.8) * 7, 24 + Math.sin(t * 1.8) * 5)
  }

  /** Плавное смещение подводной глубины — fbm-узор в мировых координатах
   *  медленно плывёт под лодкой. Координаты привязаны к миру, а не к плитке,
   *  поэтому узор стыкуется между тайлами без швов. Цвет и сила зависят от
   *  полосы глубины: светлее у поверхности (уровень 1), темнее на дне (уровень 3).
   *  Рисуется тонким оверлеем поверх статической тайл textures — перерисовка
   *  целых плит-textur каждый кадр была бы слишком дорогой на Canvas 2D. */
  private animateDepth(g: Phaser.GameObjects.Graphics, t: number, sx: number, sy: number, vw: number, vh: number, z: number) {
    if (!night.atSea) return
    const camera = this.cameras.main
    const hex = (h: string) => parseInt(h.slice(1), 16)

    const cell = 140
    const speed = 0.08
    const freq = 0.0008

    const x0 = Math.floor((sx - cell) / cell) * cell
    const x1 = sx + vw + cell
    const y0 = Math.floor((sy - cell) / cell) * cell
    const y1 = sy + vh + cell

    for (let cy = y0; cy <= y1; cy += cell) {
      const bandY = cy / WORLD.height
      let colorDark = '#051014'
      let colorLight = '#2a4a57'
      if (bandY >= 1 / 3 && bandY < 2 / 3) {
        colorDark = '#051014'
        colorLight = '#152a32'
      } else if (bandY >= 2 / 3) {
        colorDark = '#020608'
        colorLight = '#0a1a1e'
      }

      for (let cx = x0; cx <= x1; cx += cell) {
        const d = fbm(cx * freq + t * speed, cy * freq + t * speed * 1.4, 3)
        if (d < 0.40) continue
        const strength = (d - 0.40) / 0.60
        const alpha = strength * 0.06
        const radius = cell * (0.30 + strength * 0.70)

        g.fillStyle(hex(colorDark), alpha * 0.45)
        g.fillCircle(cx, cy, radius)
        g.fillStyle(hex(colorLight), alpha)
        g.fillCircle(cx, cy, radius * 0.4)
      }
    }
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  backgroundColor: '#0a1418',
  parent: 'bay',
  scene: [Water],
  scale: { mode: Phaser.Scale.RESIZE, width: 1100, height: 620 },
  banner: false,
})
