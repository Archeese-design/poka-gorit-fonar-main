const TILE_SIZE = 768
const VIEW_PADDING = 192

type TileBounds = { left: number; top: number; right: number; bottom: number }
type Size = { width: number; height: number }
export type TerrainTile = Size & { x: number; y: number }

export function terrainRange(view: TileBounds, world: Size): TileBounds {
  const column = (x: number) => Math.max(0, Math.min(Math.ceil(world.width / TILE_SIZE) - 1, Math.floor(x / TILE_SIZE)))
  const row = (y: number) => Math.max(0, Math.min(Math.ceil(world.height / TILE_SIZE) - 1, Math.floor(y / TILE_SIZE)))
  return {
    left: column(view.left - VIEW_PADDING),
    top: row(view.top - VIEW_PADDING),
    right: column(view.right + VIEW_PADDING),
    bottom: row(view.bottom + VIEW_PADDING),
  }
}

export function terrainTile(column: number, row: number, world: Size): TerrainTile {
  const x = column * TILE_SIZE
  const y = row * TILE_SIZE
  return { x, y, width: Math.min(TILE_SIZE, world.width - x), height: Math.min(TILE_SIZE, world.height - y) }
}
