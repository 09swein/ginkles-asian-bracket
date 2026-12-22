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
  roundRect(ctx, x, y, w, h, 8)
  ctx.fillStyle = options.championPath ? '#f6ead0' : options.winner ? '#e7efe6' : '#fffdfb'
  ctx.fill()
  ctx.lineWidth = options.championPath ? 3 : 1.5
  ctx.strokeStyle = options.championPath ? '#c4a46a' : '#e4d9cc'
  ctx.stroke()

  const pad = 10
  const seed = cuisine ? String(cuisine.regionSeed) : '·'
  ctx.font = '600 16px "DM Sans", sans-serif'
  ctx.fillStyle = '#7d8b78'
  const seedWidth = 22
  if (options.align === 'right') {
    ctx.textAlign = 'right'
    ctx.fillText(seed, x + w - pad, y + h / 2 + 5)
    ctx.font = '600 18px "DM Sans", sans-serif'
    ctx.fillStyle = cuisine ? '#2c2723' : '#9a9386'
    ctx.textAlign = 'right'
    ctx.fillText(
      fitText(ctx, cuisine?.shortName ?? 'TBD', w - pad * 2 - seedWidth),
      x + w - pad - seedWidth,
      y + h / 2 + 6,
    )
  } else {
    ctx.textAlign = 'left'
    ctx.fillText(seed, x + pad, y + h / 2 + 5)
    ctx.font = '600 18px "DM Sans", sans-serif'
    ctx.fillStyle = cuisine ? '#2c2723' : '#9a9386'
    ctx.fillText(
      fitText(ctx, cuisine?.shortName ?? 'TBD', w - pad * 2 - seedWidth),
      x + pad + seedWidth,
      y + h / 2 + 6,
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
  const slotW = 210
  const slotH = 36
  const gapY = 10
  const colGap = 28
  const cols = direction === 'ltr' ? [0, 1, 2, 3] : [3, 2, 1, 0]

  ctx.font = '600 22px "DM Sans", sans-serif'
  ctx.fillStyle = '#2c2723'
  ctx.textAlign = direction === 'ltr' ? 'left' : 'right'
  const titleX = direction === 'ltr' ? originX : originX + slotW * 4 + colGap * 3
  ctx.fillText(region.name.toUpperCase(), titleX, originY - 16)

  const slotY = (index: number, roundSpan: number) => {
    const block = (slotH + gapY) * roundSpan
    return originY + index * block + (block - slotH) / 2
  }

  const colX = (col: number) => originX + cols[col] * (slotW + colGap)

  // Round of 32 teams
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
      ctx.strokeStyle = path.has(matchId) ? '#c4a46a' : '#c5d0c2'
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

export async function renderBracketPng(
  picks: Picks,
  playerName: string,
): Promise<Blob> {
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

  ctx.fillStyle = '#f7f3ee'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  ctx.fillStyle = '#7d8b78'
  ctx.font = '600 20px "DM Sans", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('TORONTO  ·  32 CUISINES', 52, 48)
  ctx.fillStyle = '#2c2723'
  ctx.font = '700 58px Fraunces, Georgia, serif'
  ctx.fillText('Ginkles Asian Bracket', 50, 108)

  if (playerName.trim()) {
    ctx.textAlign = 'right'
    ctx.fillStyle = '#c4654a'
    ctx.font = '600 26px "DM Sans", sans-serif'
    ctx.fillText(playerName.trim(), WIDTH - 52, 78)
  }

  // Champion spotlight
  const spotX = 48
  const spotY = 132
  const spotW = WIDTH - 96
  const spotH = 280
  roundRect(ctx, spotX, spotY, spotW, spotH, 28)
  ctx.fillStyle = '#fffdfb'
  ctx.fill()
  ctx.strokeStyle = '#eadfce'
  ctx.lineWidth = 2
  ctx.stroke()

  const photo = imageMap[champion.id]
  ctx.save()
  roundRect(ctx, spotX + 16, spotY + 16, 420, 248, 20)
  ctx.clip()
  if (photo) drawCover(ctx, photo, spotX + 16, spotY + 16, 420, 248)
  ctx.restore()

  ctx.fillStyle = '#c4654a'
  ctx.font = '600 20px "DM Sans", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('CHAMPION', spotX + 464, spotY + 78)
  ctx.fillStyle = '#2c2723'
  ctx.font = '700 54px Fraunces, Georgia, serif'
  ctx.fillText(fitText(ctx, champion.name, 1100), spotX + 464, spotY + 142)
  ctx.fillStyle = '#5c564f'
  ctx.font = '500 28px "DM Sans", sans-serif'
  ctx.fillText(champion.dish, spotX + 464, spotY + 188)
  ctx.fillStyle = '#7d8b78'
  ctx.font = '600 20px "DM Sans", sans-serif'
  ctx.fillText(`Seed ${champion.seed}  ·  ${champion.regionSeed} seed in region`, spotX + 464, spotY + 228)

  ctx.fillStyle = '#c4a46a'
  roundRect(ctx, WIDTH - 230, spotY + 96, 132, 88, 20)
  ctx.fill()
  ctx.fillStyle = '#2c2723'
  ctx.font = '600 18px "DM Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('WINNER', WIDTH - 164, spotY + 148)

  // Bracket
  const pathIds = path
  drawRegion(ctx, 'east', picks, 40, 470, 'ltr', pathIds)
  drawRegion(ctx, 'north', picks, 40, 1040, 'ltr', pathIds)
  drawRegion(ctx, 'southeast', picks, 1420, 470, 'rtl', pathIds)
  drawRegion(ctx, 'south', picks, 1420, 1040, 'rtl', pathIds)

  // Center finals
  const f4a = matchTeams(MATCH_BY_ID['f4-0'], picks)
  const f4b = matchTeams(MATCH_BY_ID['f4-1'], picks)
  const f4aWin = matchWinner(MATCH_BY_ID['f4-0'], picks)
  const f4bWin = matchWinner(MATCH_BY_ID['f4-1'], picks)
  const champWin = matchWinner(MATCH_BY_ID.champ, picks)

  const slotH = 36
  const regionBlock = (slotH + 10) * 8
  const winnerMidY = (originY: number) => originY + (regionBlock - slotH) / 2 + slotH / 2
  const eastY = winnerMidY(470)
  const northY = winnerMidY(1040)
  const leftWinnerRight = 40 + 3 * (210 + 28) + 210
  const rightWinnerLeft = 1420

  const centerX = 1004
  const centerW = 392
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

  const connect = (fromX: number, fromY: number, toX: number, toY: number, onPath: boolean) => {
    const midX = (fromX + toX) / 2
    ctx.beginPath()
    ctx.strokeStyle = onPath ? '#c4a46a' : '#c5d0c2'
    ctx.lineWidth = onPath ? 3 : 2
    ctx.moveTo(fromX, fromY)
    ctx.lineTo(midX, fromY)
    ctx.lineTo(midX, toY)
    ctx.lineTo(toX, toY)
    ctx.stroke()
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#2c2723'
  ctx.font = '600 20px "DM Sans", sans-serif'
  ctx.fillText('FINAL FOUR', centerX + centerW / 2, eastY - 62)
  drawCenterMatch(f4a[0], f4a[1], f4aWin, eastY, 'f4-0')
  connect(leftWinnerRight, eastY, centerX, eastY - 26, path.has('f4-0') && f4aWin?.id === f4a[0]?.id)
  connect(rightWinnerLeft, eastY, centerX + centerW, eastY - 26, path.has('f4-0') && f4aWin?.id === f4a[1]?.id)

  ctx.fillStyle = '#2c2723'
  ctx.font = '600 20px "DM Sans", sans-serif'
  ctx.fillText('FINAL FOUR', centerX + centerW / 2, northY - 62)
  drawCenterMatch(f4b[0], f4b[1], f4bWin, northY, 'f4-1')
  connect(leftWinnerRight, northY, centerX, northY - 26, path.has('f4-1') && f4bWin?.id === f4b[0]?.id)
  connect(rightWinnerLeft, northY, centerX + centerW, northY - 26, path.has('f4-1') && f4bWin?.id === f4b[1]?.id)

  const champY = (eastY + northY) / 2
  ctx.fillStyle = '#2c2723'
  ctx.font = '600 20px "DM Sans", sans-serif'
  ctx.fillText('CHAMPIONSHIP', centerX + centerW / 2, champY - 62)
  drawCenterMatch(f4aWin, f4bWin, champWin, champY, 'champ')

  ctx.fillStyle = '#c4654a'
  ctx.font = '700 28px Fraunces, Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText(champion.name, centerX + centerW / 2, champY + 92)
  ctx.font = '600 16px "DM Sans", sans-serif'
  ctx.fillStyle = '#7d8b78'
  ctx.fillText('CHAMPION', centerX + centerW / 2, champY + 116)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#8a8178'
  ctx.font = '500 16px "DM Sans", sans-serif'
  ctx.fillText(
    'Gold marks the champion’s path through all 31 matchups',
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
