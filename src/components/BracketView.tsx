import { REGIONS, type Cuisine, type RegionId } from '../data/cuisines'
import {
  MATCH_BY_ID,
  isMatchReady,
  matchTeams,
  matchWinner,
  winningPathIds,
  type MatchDef,
  type Picks,
} from '../lib/bracket'

interface BracketViewProps {
  picks: Picks
  currentMatchId?: string | null
  onJump: (matchId: string) => void
}

function TeamLine({
  cuisine,
  won,
  path,
}: {
  cuisine: Cuisine | null
  won: boolean
  path: boolean
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-[15px] ${
        path
          ? 'bg-gold/18 text-ink'
          : won
            ? 'bg-cyan/12 text-ink'
            : 'bg-canvas-2/80 text-ink/80'
      }`}
    >
      <span className="min-w-0 flex-1 leading-tight">
        {cuisine ? (
          <>
            <span className="mr-1.5 text-[12px] font-medium text-tertiary">{cuisine.regionSeed}</span>
            {cuisine.shortName}
          </>
        ) : (
          <span className="text-tertiary">TBD</span>
        )}
      </span>
      {won ? <span className="text-[11px] font-semibold text-cyan">W</span> : null}
    </div>
  )
}

function MatchCard({
  match,
  picks,
  current,
  path,
  onJump,
  showRoundLabel = true,
}: {
  match: MatchDef
  picks: Picks
  current: boolean
  path: boolean
  onJump: (matchId: string) => void
  showRoundLabel?: boolean
}) {
  const [a, b] = matchTeams(match, picks)
  const winner = matchWinner(match, picks)
  const ready = isMatchReady(match, picks)

  return (
    <button
      type="button"
      disabled={!ready}
      onClick={() => onJump(match.id)}
      className={`w-full rounded-2xl border p-2.5 text-left transition duration-200 ${
        current
          ? 'border-cyan bg-[#16102c] shadow-[0_0_16px_rgba(0,240,255,0.22)]'
          : path
            ? 'border-gold/50 bg-[#16102c]'
            : 'border-cyan/15 bg-[#130d26]/80'
      } ${ready ? 'hover:border-cyan/40' : 'cursor-default opacity-80'}`}
    >
      {showRoundLabel ? (
        <p className="mb-1.5 text-[11px] font-medium text-tertiary">
          {match.round === 'champ'
            ? 'Championship'
            : match.round === 'f4'
              ? 'Final Four'
              : match.round === 'e8'
                ? 'Elite 8'
                : 'Round of 16'}
        </p>
      ) : null}
      <div className="space-y-1.5">
        <TeamLine cuisine={a} won={Boolean(winner && a && winner.id === a.id)} path={Boolean(path && winner && a && winner.id === a.id)} />
        <TeamLine cuisine={b} won={Boolean(winner && b && winner.id === b.id)} path={Boolean(path && winner && b && winner.id === b.id)} />
      </div>
    </button>
  )
}

function RegionBracket({
  regionId,
  picks,
  currentMatchId,
  path,
  onJump,
}: {
  regionId: RegionId
  picks: Picks
  currentMatchId?: string | null
  path: Set<string>
  onJump: (matchId: string) => void
}) {
  const region = REGIONS.find((item) => item.id === regionId)!
  const r16 = [0, 1].map((index) => MATCH_BY_ID[`r16-${regionId}-${index}`])
  const e8 = MATCH_BY_ID[`e8-${regionId}`]

  return (
    <section className="apple-card rounded-[24px] p-4 sm:p-5">
      <div className="mb-4">
        <h3 className="text-[22px] font-semibold tracking-[-0.03em] text-ink">{region.name}</h3>
        <p className="mt-1 text-[13px] text-tertiary">{region.blurb}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <p className="text-[12px] font-medium text-tertiary">Round of 16</p>
          {r16.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              picks={picks}
              current={currentMatchId === match.id}
              path={path.has(match.id)}
              onJump={onJump}
              showRoundLabel={false}
            />
          ))}
        </div>
        <div className="space-y-3 sm:pt-10">
          <p className="text-[12px] font-medium text-tertiary">Elite 8</p>
          <MatchCard
            match={e8}
            picks={picks}
            current={currentMatchId === e8.id}
            path={path.has(e8.id)}
            onJump={onJump}
            showRoundLabel={false}
          />
        </div>
      </div>
    </section>
  )
}

export function BracketView({ picks, currentMatchId, onJump }: BracketViewProps) {
  const path = winningPathIds(picks)

  return (
    <section className="space-y-5">
      <div>
        <p className="text-[13px] font-medium text-cyan">Championship bracket</p>
        <h2 className="mt-1 text-[32px] font-semibold tracking-[-0.03em] text-ink">The full bracket</h2>
        <p className="mt-1 text-[15px] text-secondary">
          Tap any ready matchup to jump there or change a pick.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {REGIONS.map((region) => (
          <RegionBracket
            key={region.id}
            regionId={region.id}
            picks={picks}
            currentMatchId={currentMatchId}
            path={path}
            onJump={onJump}
          />
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <MatchCard
          match={MATCH_BY_ID['f4-0']}
          picks={picks}
          current={currentMatchId === 'f4-0'}
          path={path.has('f4-0')}
          onJump={onJump}
        />
        <MatchCard
          match={MATCH_BY_ID['f4-1']}
          picks={picks}
          current={currentMatchId === 'f4-1'}
          path={path.has('f4-1')}
          onJump={onJump}
        />
        <MatchCard
          match={MATCH_BY_ID.champ}
          picks={picks}
          current={currentMatchId === 'champ'}
          path={path.has('champ')}
          onJump={onJump}
        />
      </div>
    </section>
  )
}
