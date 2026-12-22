export type RoundMilestone = {
  id: 's16' | 'e8' | 'f4' | 'champ'
  unlocked: string
  hype: string
  detail: string
  accent: 'cyan' | 'violet' | 'magenta' | 'gold'
  completed: number
}

export const ROUND_MILESTONES: Record<number, RoundMilestone> = {
  16: {
    id: 's16',
    unlocked: 'Sweet 16 Unlocked',
    hype: 'Halfway there!',
    detail: 'Sixteen dishes survived. The plates just got louder.',
    accent: 'cyan',
    completed: 16,
  },
  24: {
    id: 'e8',
    unlocked: 'Elite 8',
    hype: 'Getting closer!',
    detail: 'Eight contenders left. Ginkle’s dinner is heating up.',
    accent: 'violet',
    completed: 24,
  },
  28: {
    id: 'f4',
    unlocked: 'Final Four',
    hype: 'Almost dinner time!',
    detail: 'Four regions, four plates, one very hungry decision.',
    accent: 'magenta',
    completed: 28,
  },
  30: {
    id: 'champ',
    unlocked: 'The Championship',
    hype: 'One vote left!',
    detail: 'Two dishes remain. Make it delicious.',
    accent: 'gold',
    completed: 30,
  },
}

export function milestoneForCount(completed: number): RoundMilestone | null {
  return ROUND_MILESTONES[completed] ?? null
}

export function milestoneForRound(round: 'r32' | 's16' | 'e8' | 'f4'): RoundMilestone {
  if (round === 'r32') return ROUND_MILESTONES[16]!
  if (round === 's16') return ROUND_MILESTONES[24]!
  if (round === 'e8') return ROUND_MILESTONES[28]!
  return ROUND_MILESTONES[30]!
}
