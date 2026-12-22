export type RoundMilestone = {
  id: 'e8' | 'f4' | 'champ'
  unlocked: string
  hype: string
  detail: string
  accent: 'cyan' | 'violet' | 'magenta' | 'gold'
  completed: number
}

export const ROUND_MILESTONES: Record<number, RoundMilestone> = {
  8: {
    id: 'e8',
    unlocked: 'Elite 8',
    hype: 'Halfway there!',
    detail: 'Eight dishes survived. The plates just got louder.',
    accent: 'cyan',
    completed: 8,
  },
  12: {
    id: 'f4',
    unlocked: 'Final Four',
    hype: 'Almost dinner time!',
    detail: 'Four brackets, four plates, one very hungry decision.',
    accent: 'magenta',
    completed: 12,
  },
  14: {
    id: 'champ',
    unlocked: 'The Championship',
    hype: 'One vote left!',
    detail: 'Two dishes remain. Make it delicious.',
    accent: 'gold',
    completed: 14,
  },
}

export function milestoneForCount(completed: number): RoundMilestone | null {
  return ROUND_MILESTONES[completed] ?? null
}

export function milestoneForRound(round: 'r16' | 'e8' | 'f4'): RoundMilestone {
  if (round === 'r16') return ROUND_MILESTONES[8]!
  if (round === 'e8') return ROUND_MILESTONES[12]!
  return ROUND_MILESTONES[14]!
}
