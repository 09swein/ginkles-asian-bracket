import { CUISINE_BY_ID, REGIONS, type Cuisine, type RegionId } from '../data/cuisines'
import {
  MATCH_BY_ID,
  championOf,
  matchTeams,
  matchWinner,
  regionTeams,
  winningPathIds,
  type Picks,
} from './bracket'

const WIDTH = 2400
const HEIGHT = 1680
const SCALE = 2
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif'
const SLOT_W = 196
const SLOT_H = 36
const GAP_Y = 11
const COL_GAP = 14
const LEFT_X = 28
const REGION_W = SLOT_W * 4 + COL_GAP * 3
const RIGHT_X = WIDTH - LEFT_X - REGION_W
const EAST_Y = 168
const NORTH_Y = 980
const CENTER_W = 300
const CENTER_X = (WIDTH - CENTER_W) / 2
const PHOTO_SIZE = 440

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let next = text
  while (next.length > 1 && ctx.measureText(`${next}…`).width > maxWidth) {
    next = next.slice(0, -1)
  }
  return `${next}…`
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / image.width, h / image.height)
  const dw = image.width * scale
  const dh = image.height * scale
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
}

function drawTeamSlot(
  ctx: CanvasRenderingContext2D,
  cuisine: Cuisine | null,
  x: number,
  y: number,
  w: number,
  h: number,
  options: { winner?: boolean; championPath?: boolean; align?: 'left' | 'right' },
) {
  ctx.save()
  roundRect(ctx, x, y, w, h, 10)
  ctx.fillStyle = options.championPath ? '#3a2a12' : options.winner ? '#1b2740' : '#16102c'
  ctx.fill()
  ctx.lineWidth = options.championPath ? 2.5 : 1.25
  ctx.strokeStyle = options.championPath ? '#ffd166' : 'rgba(0,240,255,0.22)'
  ctx.stroke()

  const pad = 10
  const seed = cuisine ? String(cuisine.regionSeed) : '·'
  ctx.font = `500 16px ${FONT}`
  ctx.fillStyle = '#9a88c4'
  const seedWidth = 22
  if (options.align === 'right') {
    ctx.textAlign = 'right'
    ctx.fillText(seed, x + w - pad, y + h / 2 + 5)
    ctx.font = `600 16px ${FONT}`
    ctx.fillStyle = cuisine ? '#f6f1ff' : '#9a88c4'
    ctx.textAlign = 'right'
    ctx.fillText(
      fitText(ctx, cuisine?.shortName ?? 'TBD', w - pad * 2 - seedWidth),
      x + w - pad - seedWidth,
      y + h / 2 + 5,
    )
  } else {
    ctx.textAlign = 'left'
    ctx.fillText(seed, x + pad, y + h / 2 + 5)
    ctx.font = `600 16px ${FONT}`
    ctx.fillStyle = cuisine ? '#f6f1ff' : '#9a88c4'
    ctx.fillText(
      fitText(ctx, cuisine?.shortName ?? 'TBD', w - pad * 2 - seedWidth),
      x + pad + seedWidth,
      y + h / 2 + 5,
    )
  }
  ctx.restore()
}

function drawRegion(
  ctx: CanvasRenderingContext2D,
  regionId: RegionId,
  picks: Picks,
  originX: number,
  originY: number,
  direction: 'ltr' | 'rtl',
  path: Set<string>,
) {
  const region = REGIONS.find((item) => item.id === regionId)!
  const teams = regionTeams(regionId)
  const slotW = SLOT_W
  const slotH = SLOT_H
  const gapY = GAP_Y
  const colGap = COL_GAP
  const cols = direction === 'ltr' ? [0, 1, 2, 3] : [3, 2, 1, 0]

  ctx.font = `600 22px ${FONT}`
  ctx.fillStyle = '#f6f1ff'
  ctx.textAlign = direction === 'ltr' ? 'left' : 'right'
  const titleX = direction === 'ltr' ? originX : originX + slotW * 4 + colGap * 3
  ctx.fillText(region.name.toUpperCase(), titleX, originY - 16)

  const slotY = (index: number, roundSpan: number) => {
    const block = (slotH + gapY) * roundSpan
    return originY + index * block + (block - slotH) / 2
  }

  const colX = (col: number) => originX + cols[col] * (slotW + colGap)

  teams.forEach((team, index) => {
    const matchIndex = Math.floor(index / 2)
    const matchId = `r32-${regionId}-${matchIndex}`
    const winner = matchWinner(MATCH_BY_ID[matchId], picks)
    drawTeamSlot(ctx, team, colX(0), slotY(index, 1), slotW, slotH, {
      winner: winner?.id === team.id,
      championPath: path.has(matchId) && winner?.id === team.id,
      align: direction === 'ltr' ? 'left' : 'right',
    })
  })

  const drawAdvance = (
    matchIds: string[],
    fromCol: number,
    toCol: number,
    span: number,
  ) => {
    matchIds.forEach((matchId, index) => {
      const winner = matchWinner(MATCH_BY_ID[matchId], picks)
      const y = slotY(index, span)
      const x = colX(toCol)
      drawTeamSlot(ctx, winner, x, y, slotW, slotH, {
        winner: Boolean(winner),
        championPath: path.has(matchId),
        align: direction === 'ltr' ? 'left' : 'right',
      })

      const fromX = direction === 'ltr' ? colX(fromCol) + slotW : colX(fromCol)
      const toX = direction === 'ltr' ? x : x + slotW
      const midX = (fromX + toX) / 2
      const topY = slotY(index * 2, span / 2) + slotH / 2
      const botY = slotY(index * 2 + 1, span / 2) + slotH / 2
      const joinY = y + slotH / 2
      ctx.beginPath()
      ctx.strokeStyle = path.has(matchId) ? '#ffd166' : 'rgba(157,78,221,0.45)'
      ctx.lineWidth = path.has(matchId) ? 3 : 2
      ctx.moveTo(fromX, topY)
      ctx.lineTo(midX, topY)
      ctx.lineTo(midX, botY)
      ctx.lineTo(fromX, botY)
      ctx.moveTo(midX, joinY)
      ctx.lineTo(toX, joinY)
      ctx.stroke()
    })
  }

  drawAdvance(
    [0, 1, 2, 3].map((i) => `r32-${regionId}-${i}`),
    0,
    1,
    2,
  )
  drawAdvance(
    [0, 1].map((i) => `s16-${regionId}-${i}`),
    1,
    2,
    4,
  )
  drawAdvance([`e8-${regionId}`], 2, 3, 8)
}

export async function renderBracketPng(picks: Picks): Promise<Blob> {
  const champion = championOf(picks)
  if (!champion) {
    throw new Error('Bracket is not complete')
  }

  await document.fonts.ready
  const images = await Promise.all(
    Object.values(CUISINE_BY_ID).map(async (cuisine) => {
      const image = await loadImage(cuisine.photo)
      return [cuisine.id, image] as const
    }),
  )
  const imageMap = Object.fromEntries(images)
  const path = winningPathIds(picks)

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH * SCALE
  canvas.height = HEIGHT * SCALE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is unavailable')
  ctx.scale(SCALE, SCALE)

  ctx.fillStyle = '#0b0718'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glowA = ctx.createRadialGradient(80, 0, 20, 80, 0, 520)
  glowA.addColorStop(0, 'rgba(255,46,147,0.28)')
  glowA.addColorStop(1, 'rgba(255,46,147,0)')
  ctx.fillStyle = glowA
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glowB = ctx.createRadialGradient(WIDTH - 40, 20, 20, WIDTH - 40, 20, 480)
  glowB.addColorStop(0, 'rgba(0,240,255,0.2)')
  glowB.addColorStop(1, 'rgba(0,240,255,0)')
  ctx.fillStyle = glowB
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  ctx.fillStyle = '#00f0ff'
  ctx.font = `500 20px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText('GINKLE’S DINNER  ·  32 DISHES', WIDTH / 2, 46)
  ctx.fillStyle = '#f6f1ff'
  ctx.font = `600 52px ${FONT}`
  ctx.fillText('Ginkles Asian Bracket', WIDTH / 2, 102)

  const pathIds = path
  drawRegion(ctx, 'east', picks, LEFT_X, EAST_Y, 'ltr', pathIds)
  drawRegion(ctx, 'north', picks, LEFT_X, NORTH_Y, 'ltr', pathIds)
  drawRegion(ctx, 'southeast', picks, RIGHT_X, EAST_Y, 'rtl', pathIds)
  drawRegion(ctx, 'south', picks, RIGHT_X, NORTH_Y, 'rtl', pathIds)

  const f4a = matchTeams(MATCH_BY_ID['f4-0'], picks)
  const f4b = matchTeams(MATCH_BY_ID['f4-1'], picks)
  const f4aWin = matchWinner(MATCH_BY_ID['f4-0'], picks)
  const f4bWin = matchWinner(MATCH_BY_ID['f4-1'], picks)
  const champWin = matchWinner(MATCH_BY_ID.champ, picks)

  const regionBlock = (SLOT_H + GAP_Y) * 8
  const winnerMidY = (originY: number) => originY + (regionBlock - SLOT_H) / 2 + SLOT_H / 2
  const eastY = winnerMidY(EAST_Y)
  const northY = winnerMidY(NORTH_Y)
  const leftWinnerRight = LEFT_X + REGION_W
  const rightWinnerLeft = RIGHT_X

  const photoX = (WIDTH - PHOTO_SIZE) / 2
  const photoY = (HEIGHT - PHOTO_SIZE) / 2 - 8
  const photo = imageMap[champion.id]

  ctx.save()
  roundRect(ctx, photoX - 10, photoY - 10, PHOTO_SIZE + 20, PHOTO_SIZE + 20, 32)
  ctx.fillStyle = '#16102c'
  ctx.fill()
  ctx.strokeStyle = '#ffd166'
  ctx.lineWidth = 4
  ctx.shadowColor = 'rgba(255, 209, 102, 0.55)'
  ctx.shadowBlur = 28
  ctx.stroke()
  ctx.restore()

  ctx.save()
  roundRect(ctx, photoX, photoY, PHOTO_SIZE, PHOTO_SIZE, 24)
  ctx.clip()
  if (photo) drawCover(ctx, photo, photoX, photoY, PHOTO_SIZE, PHOTO_SIZE)
  ctx.restore()

  ctx.save()
  roundRect(ctx, photoX, photoY, PHOTO_SIZE, PHOTO_SIZE, 24)
  ctx.strokeStyle = 'rgba(0,240,255,0.55)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()

  const centerX = CENTER_X
  const centerW = CENTER_W
  const f4TopY = 292
  const champY = photoY + PHOTO_SIZE + 176
  const f4BotY = champY + 136

  const drawCenterMatch = (
    top: Cuisine | null,
    bottom: Cuisine | null,
    winner: Cuisine | null,
    midY: number,
    matchId: string,
  ) => {
    const topY = midY - 46
    const botY = midY + 10
    drawTeamSlot(ctx, top, centerX, topY, centerW, 40, {
      winner: winner?.id === top?.id,
      championPath: path.has(matchId) && winner?.id === top?.id,
    })
    drawTeamSlot(ctx, bottom, centerX, botY, centerW, 40, {
      winner: winner?.id === bottom?.id,
      championPath: path.has(matchId) && winner?.id === bottom?.id,
    })
  }

  const connect = (
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    onPath: boolean,
    viaX?: number,
  ) => {
    const midX = viaX ?? (fromX + toX) / 2
    ctx.beginPath()
    ctx.strokeStyle = onPath ? '#ffd166' : 'rgba(157,78,221,0.45)'
    ctx.lineWidth = onPath ? 3 : 2
    ctx.moveTo(fromX, fromY)
    ctx.lineTo(midX, fromY)
    ctx.lineTo(midX, toY)
    ctx.lineTo(toX, toY)
    ctx.stroke()
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#f6f1ff'
  ctx.font = `600 18px ${FONT}`
  ctx.fillText('FINAL FOUR', centerX + centerW / 2, f4TopY - 58)
  drawCenterMatch(f4a[0], f4a[1], f4aWin, f4TopY, 'f4-0')
  connect(
    leftWinnerRight,
    eastY,
    centerX,
    f4TopY - 26,
    path.has('f4-0') && f4aWin?.id === f4a[0]?.id,
    leftWinnerRight + 18,
  )
  connect(
    leftWinnerRight,
    northY,
    centerX,
    f4TopY + 30,
    path.has('f4-0') && f4aWin?.id === f4a[1]?.id,
    leftWinnerRight + 36,
  )

  ctx.fillStyle = '#ffd166'
  ctx.font = `600 26px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText(fitText(ctx, champion.dish, PHOTO_SIZE + 80), WIDTH / 2, photoY + PHOTO_SIZE + 36)
  ctx.font = `500 16px ${FONT}`
  ctx.fillStyle = '#c9b8e8'
  ctx.fillText(champion.name, WIDTH / 2, photoY + PHOTO_SIZE + 58)

  ctx.fillStyle = '#f6f1ff'
  ctx.font = `600 18px ${FONT}`
  ctx.fillText('CHAMPIONSHIP', centerX + centerW / 2, champY - 58)
  drawCenterMatch(f4aWin, f4bWin, champWin, champY, 'champ')

  ctx.fillStyle = '#f6f1ff'
  ctx.font = `600 18px ${FONT}`
  ctx.fillText('FINAL FOUR', centerX + centerW / 2, f4BotY - 58)
  drawCenterMatch(f4b[0], f4b[1], f4bWin, f4BotY, 'f4-1')
  connect(
    rightWinnerLeft,
    eastY,
    centerX + centerW,
    f4BotY - 26,
    path.has('f4-1') && f4bWin?.id === f4b[0]?.id,
    rightWinnerLeft - 18,
  )
  connect(
    rightWinnerLeft,
    northY,
    centerX + centerW,
    f4BotY + 30,
    path.has('f4-1') && f4bWin?.id === f4b[1]?.id,
    rightWinnerLeft - 36,
  )

  ctx.textAlign = 'center'
  ctx.fillStyle = '#9a88c4'
  ctx.font = `500 16px ${FONT}`
  ctx.fillText(
    'Gold marks the winning dish’s path through all 31 matchups',
    WIDTH / 2,
    HEIGHT - 28,
  )

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  )
  if (!blob) throw new Error('Could not export PNG')
  return blob
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
