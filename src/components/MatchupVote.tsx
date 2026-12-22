import { useEffect } from 'react'
import { matchTeams, roundProgress, type MatchDef, type Picks } from '../lib/bracket'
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
      <div className="flex items-end justify-between gap-3 px-0.5">
        <div>
          <p className="text-[13px] font-medium text-tertiary">
            {progress.roundName} · {progress.matchNumber} of {progress.matchCount}
          </p>
          <h2 className="mt-0.5 text-[22px] font-semibold tracking-[-0.03em] text-ink sm:text-[28px]">
            Which would Ginkle rather eat?
          </h2>
        </div>
        <p className="pb-0.5 text-[13px] font-medium text-tertiary">
          {progress.completed} / 31
        </p>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-fill">
        <div
          className="h-full rounded-full bg-blue transition-all duration-300"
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
          <span className="rounded-full bg-white px-3 py-1 text-[12px] font-semibold tracking-[0.08em] text-tertiary shadow-sm ring-1 ring-black/6">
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
