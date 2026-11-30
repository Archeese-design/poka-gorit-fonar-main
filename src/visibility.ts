import { lanternSight, LIGHT_SECONDS } from './game'

const maxHalfAngle = lanternSight(LIGHT_SECONDS).halfAngle

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function beamMask() {
  const size = 320
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size * 2
  const ctx = canvas.getContext('2d')!
  const pixels = ctx.createImageData(canvas.width, canvas.height)
  for (let row = 0; row < canvas.height; row++) {
    const y = (row + .5 - size) / size
    for (let col = 0; col < size; col++) {
      const x = (col + .5) / size
      const radius = Math.hypot(x, y)
      if (radius >= 1) continue
      const angle = Math.abs(Math.atan2(y, x))
      const strength = smooth((1 - radius) / .44) * smooth((maxHalfAngle - angle) / (maxHalfAngle * .37))
      pixels.data[(row * size + col) * 4 + 3] = Math.round(255 * strength)
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas
}

export class LanternVisibility {
  private canvas = document.querySelector<HTMLCanvasElement>('#visibility')!
  private context = this.canvas.getContext('2d', { alpha: true })!
  private beam = beamMask()

  draw(width: number, height: number, x: number, y: number, angle: number, zoom: number, light: number | undefined) {
    this.canvas.hidden = light === undefined
    if (light === undefined || width <= 0 || height <= 0) return
    if (this.canvas.width !== width) this.canvas.width = width
    if (this.canvas.height !== height) this.canvas.height = height
    const ctx = this.context
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#142028'
    ctx.fillRect(0, 0, width, height)
    if (light <= 0) return

    const sight = lanternSight(light)
    const radius = sight.radius * zoom
    const range = sight.forward * zoom
    ctx.save()
    ctx.translate(x, y)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.save()
    ctx.rotate(angle - Math.PI / 2)
    const beamHeight = range * Math.tan(sight.halfAngle) / Math.tan(maxHalfAngle)
    ctx.drawImage(this.beam, 0, -beamHeight, range, 2 * beamHeight)
    ctx.restore()
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
    halo.addColorStop(0, '#fdf6e4')
    halo.addColorStop(.63, '#fdf6e4')
    halo.addColorStop(.86, '#fdf6e4bb')
    halo.addColorStop(1, '#fdf6e400')
    ctx.fillStyle = halo
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2)
    ctx.restore()
  }
}
