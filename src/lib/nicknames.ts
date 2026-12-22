import { MATCHES } from './bracket'

export const GINKLE_NAMES = [
  'Ginkle',
  'Ginny',
  'Mr Ginsberg',
  'Prime Minister',
  'Barrel Shraba',
  'Tompkins',
] as const

export function ginkleNameForMatch(matchId: string): string {
  const index = MATCHES.findIndex((match) => match.id === matchId)
  const safeIndex = index < 0 ? 0 : index
  return GINKLE_NAMES[safeIndex % GINKLE_NAMES.length]
}
