import {
  CUISINE_BY_ID,
  REGIONS,
  cuisineByRegionSeed,
  type Cuisine,
  type RegionId,
} from '../data/cuisines'

export type RoundId = 'r32' | 's16' | 'e8' | 'f4' | 'champ'

export type MatchSource =
  | { kind: 'seed'; cuisineId: string }
  | { kind: 'winner'; matchId: string }

export interface MatchDef {
  id: string
  round: RoundId
  region?: RegionId
  label: string
  sources: [MatchSource, MatchSource]
}

export type Picks = Record<string, string>

export const ROUND_META: Record<
  RoundId,
  { name: string; short: string; matchCount: number }
> = {
  r32: { name: 'Round of 32', short: 'R32', matchCount: 16 },
  s16: { name: 'Sweet 16', short: 'S16', matchCount: 8 },
  e8: { name: 'Elite 8', short: 'E8', matchCount: 4 },
  f4: { name: 'Final Four', short: 'F4', matchCount: 2 },
  champ: { name: 'Championship', short: 'Final', matchCount: 1 },
}

const REGION_PAIRINGS: Array<[number, number]> = [
  [1, 8],
  [4, 5],
  [3, 6],
  [2, 7],
]

function seedSource(region: RegionId, regionSeed: number): MatchSource {
  return { kind: 'seed', cuisineId: cuisineByRegionSeed(region, regionSeed).id }
}

function winnerSource(matchId: string): MatchSource {
  return { kind: 'winner', matchId }
}

function buildMatches(): MatchDef[] {
  const matches: MatchDef[] = []

  for (const region of REGIONS) {
    REGION_PAIRINGS.forEach(([a, b], index) => {
      matches.push({
        id: `r32-${region.id}-${index}`,
        round: 'r32',
        region: region.id,
        label: `${region.name} · Round of 32`,
        sources: [seedSource(region.id, a), seedSource(region.id, b)],
      })
    })
  }

  for (const region of REGIONS) {
    matches.push({
      id: `s16-${region.id}-0`,
      round: 's16',
      region: region.id,
      label: `${region.name} · Sweet 16`,
      sources: [
        winnerSource(`r32-${region.id}-0`),
        winnerSource(`r32-${region.id}-1`),
      ],
    })
    matches.push({
      id: `s16-${region.id}-1`,
      round: 's16',
      region: region.id,
      label: `${region.name} · Sweet 16`,
      sources: [
        winnerSource(`r32-${region.id}-2`),
        winnerSource(`r32-${region.id}-3`),
      ],
    })
  }

  for (const region of REGIONS) {
    matches.push({
      id: `e8-${region.id}`,
      round: 'e8',
      region: region.id,
      label: `${region.name} · Elite 8`,
      sources: [
        winnerSource(`s16-${region.id}-0`),
        winnerSource(`s16-${region.id}-1`),
      ],
    })
  }

  matches.push({
    id: 'f4-0',
    round: 'f4',
    label: 'Final Four · East vs Northern',
    sources: [winnerSource('e8-east'), winnerSource('e8-north')],
  })
  matches.push({
    id: 'f4-1',
    round: 'f4',
    label: 'Final Four · Southeast vs South',
    sources: [winnerSource('e8-southeast'), winnerSource('e8-south')],
  })
  matches.push({
    id: 'champ',
    round: 'champ',
    label: 'Championship',
    sources: [winnerSource('f4-0'), winnerSource('f4-1')],
  })

  return matches
}

export const MATCHES: MatchDef[] = buildMatches()

export const MATCH_BY_ID: Record<string, MatchDef> = Object.fromEntries(
  MATCHES.map((match) => [match.id, match]),
)

export const ROUND_ORDER: RoundId[] = ['r32', 's16', 'e8', 'f4', 'champ']

export function matchesForRound(round: RoundId): MatchDef[] {
  return MATCHES.filter((match) => match.round === round)
}

export function resolveSource(
  source: MatchSource,
  picks: Picks,
): Cuisine | null {
  if (source.kind === 'seed') {
    return CUISINE_BY_ID[source.cuisineId] ?? null
  }
  const winnerId = picks[source.matchId]
  return winnerId ? (CUISINE_BY_ID[winnerId] ?? null) : null
}

export function matchTeams(
  match: MatchDef,
  picks: Picks,
): [Cuisine | null, Cuisine | null] {
  return [resolveSource(match.sources[0], picks), resolveSource(match.sources[1], picks)]
}

export function isMatchReady(match: MatchDef, picks: Picks): boolean {
  const [a, b] = matchTeams(match, picks)
  return Boolean(a && b)
}

export function matchWinner(match: MatchDef, picks: Picks): Cuisine | null {
  const winnerId = picks[match.id]
  if (!winnerId) return null
  const [a, b] = matchTeams(match, picks)
  if (winnerId === a?.id || winnerId === b?.id) {
    return CUISINE_BY_ID[winnerId] ?? null
  }
  return null
}

export function sanitizePicks(picks: Picks): Picks {
  const next: Picks = { ...picks }
  for (const match of MATCHES) {
    const winnerId = next[match.id]
    if (!winnerId) continue
    const [a, b] = matchTeams(match, next)
    if (winnerId !== a?.id && winnerId !== b?.id) {
      delete next[match.id]
    }
  }
  return next
}

export function applyPick(picks: Picks, matchId: string, winnerId: string): Picks {
  const match = MATCH_BY_ID[matchId]
  if (!match) return picks
  const [a, b] = matchTeams(match, picks)
  if (winnerId !== a?.id && winnerId !== b?.id) return picks
  return sanitizePicks({ ...picks, [matchId]: winnerId })
}

export function firstOpenMatch(picks: Picks): MatchDef | null {
  return MATCHES.find((match) => isMatchReady(match, picks) && !picks[match.id]) ?? null
}

export function nextOpenMatch(picks: Picks, afterId?: string): MatchDef | null {
  const start = afterId ? MATCHES.findIndex((match) => match.id === afterId) + 1 : 0
  const later = MATCHES.slice(Math.max(start, 0)).find(
    (match) => isMatchReady(match, picks) && !picks[match.id],
  )
  return later ?? firstOpenMatch(picks)
}

export function completedCount(picks: Picks): number {
  return MATCHES.filter((match) => Boolean(matchWinner(match, picks))).length
}

export function isComplete(picks: Picks): boolean {
  return completedCount(picks) === MATCHES.length
}

export function championOf(picks: Picks): Cuisine | null {
  return matchWinner(MATCH_BY_ID.champ, picks)
}

export function winningPathIds(picks: Picks): Set<string> {
  const champion = championOf(picks)
  const path = new Set<string>()
  if (!champion) return path

  const visit = (matchId: string): boolean => {
    const match = MATCH_BY_ID[matchId]
    const winner = matchWinner(match, picks)
    if (!winner || winner.id !== champion.id) return false
    path.add(matchId)
    for (const source of match.sources) {
      if (source.kind === 'winner') visit(source.matchId)
    }
    return true
  }

  visit('champ')
  return path
}

export function isRoundComplete(picks: Picks, round: RoundId): boolean {
  return matchesForRound(round).every((match) => Boolean(matchWinner(match, picks)))
}

export function newlyCompletedRound(
  previous: Picks,
  next: Picks,
): Exclude<RoundId, 'champ'> | null {
  for (const round of ROUND_ORDER) {
    if (round === 'champ') continue
    if (!isRoundComplete(previous, round) && isRoundComplete(next, round)) {
      return round
    }
  }
  return null
}

export function roundProgress(picks: Picks, match: MatchDef): {
  roundName: string
  matchNumber: number
  matchCount: number
  completed: number
} {
  const roundMatches = matchesForRound(match.round)
  const index = roundMatches.findIndex((item) => item.id === match.id)
  return {
    roundName: ROUND_META[match.round].name,
    matchNumber: index + 1,
    matchCount: roundMatches.length,
    completed: completedCount(picks),
  }
}

export function regionTeams(region: RegionId): Cuisine[] {
  return [1, 8, 4, 5, 3, 6, 2, 7].map((seed) => cuisineByRegionSeed(region, seed))
}
