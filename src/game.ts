export const WORLD = { width: 9000, height: 6900 }
export const DOCK = { x: 465, y: 454, radius: 72 }
export const LIGHT_SECONDS = 6 * 60
export const TOP_SPEED = 154
export const HOLD_COLS = 4
export const HOLD_ROWS = 3

export const FISH = {
  cod: { name: 'Треска', price: 9, width: 2, height: 1, tolerance: .38, difficulty: 'easy' },
  perch: { name: 'Окунь', price: 7, width: 1, height: 2, tolerance: .34, difficulty: 'easy' },
  flounder: { name: 'Камбала', price: 11, width: 2, height: 2, tolerance: .33, difficulty: 'easy' },
  mackerel: { name: 'Скумбрия', price: 15, width: 2, height: 1, tolerance: .28, difficulty: 'medium' },
  eel: { name: 'Угорь', price: 19, width: 3, height: 1, tolerance: .25, difficulty: 'medium' },
  seaBass: { name: 'Морской окунь', price: 23, width: 1, height: 2, tolerance: .24, difficulty: 'hard' },
  halibut: { name: 'Палтус', price: 29, width: 3, height: 2, tolerance: .22, difficulty: 'hard' },
  angler: { name: 'Удильщик', price: 38, width: 2, height: 2, tolerance: .20, difficulty: 'hard' },
  ghostEel: { name: 'Призрачный угорь', price: 76, width: 3, height: 1, tolerance: .18, difficulty: 'legendary' },
  moonAngler: { name: 'Лунный удильщик', price: 95, width: 2, height: 2, tolerance: .16, difficulty: 'legendary' },
} as const

export type FishKind = keyof typeof FISH
export type Phase = 'intro' | 'village' | 'sailing' | 'casting' | 'bite' | 'reeling' | 'cargo' | 'lost'
export type Order = 'available' | 'accepted' | 'complete'
export type Fish = { kind: FishKind; x: number; y: number }
export type Point = { x: number; y: number }
export type FishingGround = Point & {
  id: string
  terrain: 'shoal' | 'kelp' | 'wreck' | 'reef' | 'bank' | 'trench'
  radius: number
  biteChance: number
  fish: readonly FishKind[]
  rare?: { kind: FishKind; chance: number }
}

export const DIFFICULTIES = {
  easy: { progress: .35, motion: 1, bite: 4 },
  medium: { progress: .29, motion: 1.18, bite: 3.4 },
  hard: { progress: .24, motion: 1.4, bite: 2.8 },
  legendary: { progress: .21, motion: 1.56, bite: 2.55 },
} as const

const OPEN_WATER_BITE = .61
const OPEN_WATER_FISH: readonly FishKind[] = ['cod', 'cod', 'perch', 'perch', 'flounder', 'mackerel']
export const FISHING_GROUNDS: readonly FishingGround[] = [
  { id: 'shoal', terrain: 'shoal', x: 1070, y: 713, radius: 215, biteChance: .88, fish: ['cod', 'cod', 'perch'] },
  { id: 'kelp', terrain: 'kelp', x: 440, y: 1380, radius: 225, biteChance: .9, fish: ['flounder', 'perch', 'cod'] },
  { id: 'wreck', terrain: 'wreck', x: 2240, y: 750, radius: 230, biteChance: .88, fish: ['mackerel', 'eel', 'cod'] },
  { id: 'reef', terrain: 'reef', x: 1520, y: 1790, radius: 240, biteChance: .89, fish: ['eel', 'mackerel', 'flounder'] },
  { id: 'bank', terrain: 'bank', x: 2980, y: 1520, radius: 245, biteChance: .86, fish: ['seaBass', 'halibut', 'eel'], rare: { kind: 'ghostEel', chance: .08 } },
  { id: 'trench', terrain: 'trench', x: 2690, y: 2440, radius: 270, biteChance: .85, fish: ['angler', 'halibut', 'seaBass'], rare: { kind: 'moonAngler', chance: .09 } },
  { id: 'outer-kelp', terrain: 'kelp', x: 5060, y: 1190, radius: 330, biteChance: .88, fish: ['flounder', 'mackerel', 'eel'] },
  { id: 'midsea-reef', terrain: 'reef', x: 4510, y: 2540, radius: 370, biteChance: .89, fish: ['eel', 'seaBass', 'mackerel'] },
  { id: 'eastern-wreck', terrain: 'wreck', x: 7390, y: 1780, radius: 340, biteChance: .87, fish: ['seaBass', 'halibut', 'mackerel'] },
  { id: 'southwest-reef', terrain: 'reef', x: 1380, y: 4650, radius: 370, biteChance: .89, fish: ['eel', 'flounder', 'halibut'] },
  { id: 'outer-bank', terrain: 'bank', x: 6070, y: 3780, radius: 420, biteChance: .86, fish: ['halibut', 'seaBass', 'eel'], rare: { kind: 'ghostEel', chance: .08 } },
  { id: 'southern-trench', terrain: 'trench', x: 3690, y: 5820, radius: 440, biteChance: .85, fish: ['angler', 'halibut', 'seaBass'], rare: { kind: 'moonAngler', chance: .09 } },
  { id: 'eastern-reef', terrain: 'reef', x: 8190, y: 4290, radius: 380, biteChance: .87, fish: ['halibut', 'seaBass', 'eel'] },
  { id: 'outer-trench', terrain: 'trench', x: 7890, y: 5950, radius: 440, biteChance: .85, fish: ['angler', 'halibut', 'seaBass'], rare: { kind: 'moonAngler', chance: .09 } },
]

const coast: Point[] = [
  { x: 0, y: 337 }, { x: 176, y: 376 }, { x: 321, y: 325 }, { x: 457, y: 344 },
  { x: 625, y: 284 }, { x: 752, y: 303 }, { x: 902, y: 238 }, { x: 1074, y: 255 },
  { x: 1215, y: 188 }, { x: 1350, y: 203 }, { x: 1514, y: 138 }, { x: 1800, y: 157 },
  { x: 1980, y: 201 }, { x: 2160, y: 168 }, { x: 2380, y: 235 }, { x: 2530, y: 269 },
  { x: 2730, y: 217 }, { x: 2975, y: 250 }, { x: 3200, y: 147 }, { x: 3400, y: 185 },
  { x: 3600, y: 163 }, { x: 3880, y: 249 }, { x: 4165, y: 201 }, { x: 4445, y: 312 },
  { x: 4780, y: 296 }, { x: 5130, y: 395 }, { x: 5460, y: 321 }, { x: 5690, y: 235 },
  { x: 6110, y: 270 }, { x: 6540, y: 195 }, { x: 6970, y: 226 }, { x: 7290, y: 320 },
  { x: 7650, y: 430 }, { x: 7950, y: 379 }, { x: 8300, y: 287 }, { x: 8670, y: 324 },
  { x: WORLD.width, y: 239 },
]
export { coast }

export function coastAt(x: number) {
  const right = coast.findIndex(point => point.x > x)
  if (right < 1) return x <= 0 ? coast[0].y : coast[coast.length - 1].y
  const a = coast[right - 1]
  const b = coast[right]
  return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x)
}

export function fishBiting(position: Point, random: () => number): FishKind | undefined {
  const ground = FISHING_GROUNDS.find(area => (position.x - area.x) ** 2 + (position.y - area.y) ** 2 <= area.radius ** 2)
  if (random() >= (ground?.biteChance ?? OPEN_WATER_BITE)) return undefined
  if (ground?.rare && random() < ground.rare.chance) return ground.rare.kind
  const fish = ground?.fish ?? OPEN_WATER_FISH
  return fish[Math.floor(random() * fish.length)]
}

export function lanternSight(seconds: number) {
  const level = Math.max(0, Math.min(1, seconds / LIGHT_SECONDS))
  return level > 0 ? { radius: 52 + 163 * level, forward: 82 + 406 * level, halfAngle: .41 + .32 * level }
    : { radius: 0, forward: 0, halfAngle: 0 }
}

function fishingTarget(boat: Point & { angle: number }, range: number): Point {
  const positionAt = (angle: number) => {
    const x = Math.max(18, Math.min(WORLD.width - 18, boat.x + Math.sin(angle) * range))
    const y = Math.max(coastAt(x) + 23, Math.min(WORLD.height - 18, boat.y - Math.cos(angle) * range))
    return { x, y }
  }
  const forward = positionAt(boat.angle)
  return Math.hypot(forward.x - boat.x, forward.y - boat.y) >= range * .45 ? forward : positionAt(boat.angle + Math.PI)
}

export function canPlace(items: Fish[], kind: FishKind, x: number, y: number) {
  const { width, height } = FISH[kind]
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 ||
    x + width > HOLD_COLS || y + height > HOLD_ROWS) return false
  return items.every(item => {
    const other = FISH[item.kind]
    return x + width <= item.x || x >= item.x + other.width ||
      y + height <= item.y || y >= item.y + other.height
  })
}

export function firstFit(items: Fish[], kind: FishKind): Point | undefined {
  for (let y = 0; y < HOLD_ROWS; y++) {
    for (let x = 0; x < HOLD_COLS; x++) {
      if (canPlace(items, kind, x, y)) return { x, y }
    }
  }
  return undefined
}

export function readProgress(storage: Pick<Storage, 'getItem'>) {
  try {
    const value = JSON.parse(storage.getItem('lantern-night-v1') ?? '{}')
    const order: Order = value.order === 'accepted' || value.order === 'complete' ? value.order : 'available'
    const money = Number.isSafeInteger(value.money) && value.money >= 0 ? value.money : 0
    const landed: FishKind[] = Array.isArray(value.landed)
      ? value.landed.filter((kind: unknown) => typeof kind === 'string' && Object.hasOwn(FISH, kind))
      : []
    return { order, money, landed }
  } catch {
    return { order: 'available' as const, money: 0, landed: [] as FishKind[] }
  }
}

export class Night {
  phase: Phase = 'intro'
  order: Order = 'available'
  money = 0
  landed: FishKind[] = []
  hold: Fish[] = []
  boat = { x: DOCK.x, y: DOCK.y + 10, vx: 0, vy: 0, angle: 1.4 }
  light = LIGHT_SECONDS
  phaseTime = 0
  castTarget: Point | undefined
  hookedFish: FishKind | undefined
  pending: FishKind | undefined
  marker = .5
  target = .5
  velocity = 0
  progress = 0
  slack = 0
  message = ''
  private readonly random: () => number

  constructor(random: () => number = Math.random) {
    this.random = random
  }

  get atSea() {
    return ['sailing', 'casting', 'bite', 'reeling', 'cargo'].includes(this.phase)
  }
  get nearDock() { return Math.hypot(this.boat.x - DOCK.x, this.boat.y - DOCK.y) <= DOCK.radius }
  get eta() { return Math.max(1, Math.ceil(Math.hypot(this.boat.x - DOCK.x, this.boat.y - DOCK.y) / TOP_SPEED + .7)) }

  openVillage() {
    if (this.phase !== 'intro') return false
    this.phase = 'village'
    return true
  }

  accept() {
    if (this.phase !== 'village' || this.order !== 'available') return false
    this.order = 'accepted'
    return true
  }

  depart() {
    if (this.phase !== 'village' && this.phase !== 'lost') return false
    this.boat = { x: DOCK.x + 32, y: DOCK.y + 25, vx: 0, vy: 0, angle: 1.38 }
    this.light = LIGHT_SECONDS
    this.castTarget = undefined
    this.hookedFish = undefined
    this.hold = []
    this.pending = undefined
    this.message = ''
    this.phase = 'sailing'
    return true
  }

  returnToVillage() {
    if (this.phase !== 'lost') return false
    this.boat = { x: DOCK.x, y: DOCK.y + 10, vx: 0, vy: 0, angle: 1.4 }
    this.phase = 'village'
    this.message = ''
    return true
  }

  dock() {
    if (this.phase !== 'sailing' || !this.nearDock) return false
    // Previous unsold catch can stay ashore between outings.
    this.landed.push(...this.hold.map(item => item.kind))
    this.hold = []
    this.boat = { x: DOCK.x, y: DOCK.y + 10, vx: 0, vy: 0, angle: 1.4 }
    this.phase = 'village'
    this.message = 'Лодка у причала. Улов в безопасности.'
    return true
  }

  cast() {
    if (this.phase !== 'sailing') return false
    if (!firstFit(this.hold, 'cod') && !firstFit(this.hold, 'perch')) {
      this.message = 'Для рыбы нет места. Разгрузи улов в деревне.'
      return false
    }
    this.message = ''
    this.castTarget = fishingTarget(this.boat, Math.min(108, lanternSight(this.light).radius * .72))
    this.phase = 'casting'
    this.phaseTime = 1.35 + this.random() * 1.2
    this.boat.vx = this.boat.vy = 0
    return true
  }

  hook() {
    if (this.phase !== 'bite') return false
    this.phase = 'reeling'
    this.phaseTime = 0
    this.marker = .47
    this.target = .52
    this.velocity = 0
    this.progress = .15
    this.slack = 0
    return true
  }

  stow(x: number, y: number) {
    if (this.phase !== 'cargo' || !this.pending || !canPlace(this.hold, this.pending, x, y)) return false
    this.hold.push({ kind: this.pending, x, y })
    this.finishCatch(FISH[this.pending].name + ' в трюме.')
    return true
  }

  discard() {
    if (this.phase !== 'cargo') return false
    this.finishCatch('Рыба отпущена.')
    return true
  }

  sell(kind: FishKind) {
    if (this.phase !== 'village') return false
    const count = this.landed.filter(fish => fish === kind).length
    if (count <= (kind === 'cod' && this.order === 'accepted' ? 1 : 0)) return false
    const index = this.landed.lastIndexOf(kind)
    this.landed.splice(index, 1)
    this.money += FISH[kind].price
    return true
  }

  deliver() {
    if (this.phase !== 'village' || this.order !== 'accepted') return false
    const index = this.landed.indexOf('cod')
    if (index === -1) return false
    this.landed.splice(index, 1)
    this.order = 'complete'
    this.money += 12
    return true
  }

  update(dt: number, motionX: number, motionY: number, held: boolean) {
    if (!this.atSea) return
    this.light = Math.max(0, this.light - dt)
    if (this.light === 0) {
      this.phase = 'lost'
      this.hold = []
      this.pending = undefined
      this.hookedFish = undefined
      this.castTarget = undefined
      this.boat.vx = this.boat.vy = 0
      return
    }
    switch (this.phase) {
      case 'sailing':
        this.move(dt, motionX, motionY)
        break
      case 'casting':
        this.phaseTime -= dt
        if (this.phaseTime <= 0) {
          const kind = fishBiting(this.castTarget!, this.random)
          if (kind) {
            this.hookedFish = kind
            this.phase = 'bite'
            this.phaseTime = DIFFICULTIES[FISH[kind].difficulty].bite
          } else {
            this.finishCatch('Рыба не клюнула. Можно забросить снова.')
          }
        }
        break
      case 'bite':
        this.phaseTime -= dt
        if (this.phaseTime <= 0) {
          this.finishCatch('Рыба сорвалась. Можно забросить снова.')
        }
        break
      case 'reeling':
        this.reel(dt, held)
        break
    }
  }

  private finishCatch(message: string) {
    this.hookedFish = undefined
    this.castTarget = undefined
    this.pending = undefined
    this.phase = 'sailing'
    this.message = message
  }

  private move(dt: number, dx: number, dy: number) {
    const length = Math.max(1, Math.hypot(dx, dy))
    const smooth = 1 - Math.exp(-5.5 * dt)
    const b = this.boat
    b.vx += (dx / length * TOP_SPEED - b.vx) * smooth
    b.vy += (dy / length * TOP_SPEED - b.vy) * smooth
    b.x = Math.min(WORLD.width - 46, Math.max(46, b.x + b.vx * dt))
    b.y = Math.min(WORLD.height - 46, Math.max(coastAt(b.x) + 39, b.y + b.vy * dt))
    if (Math.hypot(b.vx, b.vy) > 11) {
      const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2
      b.angle += Math.atan2(Math.sin(angle - b.angle), Math.cos(angle - b.angle)) * Math.min(1, 8 * dt)
    }
  }

  private reel(dt: number, held: boolean) {
    this.phaseTime += dt
    const kind = this.hookedFish!
    const fish = FISH[kind]
    const difficulty = DIFFICULTIES[fish.difficulty]
    const motionTime = this.phaseTime * difficulty.motion
    this.target = .52 + Math.sin(motionTime * 1.78) * .13 + Math.sin(motionTime * 3.1) * .04
    this.velocity += (held ? 1.85 : -1.72) * dt
    this.velocity *= Math.exp(-2.9 * dt)
    this.marker += this.velocity * dt
    if (this.marker <= .025 || this.marker >= .975) {
      this.marker = Math.max(.025, Math.min(.975, this.marker))
      this.velocity = 0
    }
    const inZone = Math.abs(this.marker - this.target) <= fish.tolerance / 2
    this.progress = Math.max(0, Math.min(1, this.progress + (inZone ? difficulty.progress : -.11) * dt))
    this.slack = Math.max(0, this.slack + (inZone ? -1.1 : 1) * dt)
    if (this.progress >= 1) {
      this.pending = kind
      this.castTarget = undefined
      this.phase = 'cargo'
    } else if (this.slack > 5 || this.phaseTime > 22) {
      this.finishCatch('Рыба сорвалась. Попробуй чередовать нажатие и отпускание.')
    }
  }
}
