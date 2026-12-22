import { useEffect } from 'react'
import { matchTeams, roundProgress, type MatchDef, type Picks } from '../lib/bracket'
import { ginkleNameForMatch } from '../lib/nicknames'
import { CuisineCard } from './CuisineCard'

interface MatchupVoteProps {
  match: MatchDef
  picks: Picks
  onPick: (cuisineId: string) => void
}

export function MatchupVote({ match, picks, onPick }: MatchupVoteProps) {
  const [left, right] = matchTeams(match, picks)
  const progress = roundProgress(picks, match)
  const existing = picks[match.id]
  const diner = ginkleNameForMatch(match.id)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === '1' && left) onPick(left.id)
      if (event.key === '2' && right) onPick(right.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [left, right, onPick])

  if (!left || !right) {
    return (
      <div className="apple-card rounded-[28px] p-8 text-center">
        <p className="text-[22px] font-semibold tracking-[-0.03em] text-ink">
          This matchup is waiting on earlier picks.
        </p>
      </div>
    )
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2 md:gap-4">
      <div className="px-0.5">
        <p className="text-[13px] font-medium text-cyan">
          {progress.roundName} · {progress.matchNumber} of {progress.matchCount}
        </p>
        <h2 className="mt-0.5 text-[20px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[28px]">
          What would you rather eat with {diner}?
        </h2>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-fill">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan via-violet to-magenta transition-all duration-300"
          style={{ width: `${(progress.completed / 31) * 100}%` }}
        />
      </div>

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 md:grid-cols-[1fr_auto_1fr] md:grid-rows-none md:items-stretch md:gap-4">
        <CuisineCard
          cuisine={left}
          fill
          selected={existing === left.id}
          onPick={() => onPick(left.id)}
        />
        <div className="flex items-center justify-center">
          <span className="rounded-full bg-[#130d26] px-3 py-1 text-[12px] font-semibold tracking-[0.14em] text-magenta shadow-[0_0_16px_rgba(255,46,147,0.45)] ring-1 ring-magenta/50">
            VS
          </span>
        </div>
        <CuisineCard
          cuisine={right}
          fill
          selected={existing === right.id}
          onPick={() => onPick(right.id)}
        />
      </div>
    </section>
  )
}
