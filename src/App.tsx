import { RotateCcw, Undo2 } from 'lucide-react'
import { BracketView } from './components/BracketView'
import { ChampionResult } from './components/ChampionResult'
import { MatchupVote } from './components/MatchupVote'
import { OverviewTour } from './components/OverviewTour'
import { RoundComplete } from './components/RoundComplete'
import { useTournament } from './hooks/useTournament'

export default function App() {
  const tournament = useTournament()
  const voting = tournament.view === 'vote' && Boolean(tournament.currentMatch)
  const overview = tournament.view === 'overview'

  const confirmReset = () => {
    if (tournament.completed === 0 || window.confirm('Start a new bracket? Your current picks will be cleared.')) {
      tournament.reset()
    }
  }

  return (
    <div className={`relative mx-auto flex max-w-6xl flex-col ${voting ? 'max-md:h-dvh max-md:overflow-hidden' : 'min-h-screen'}`}>
      {overview ? null : (
        <header className="apple-glass safe-top sticky top-0 z-20 shrink-0 px-3 pb-2 sm:px-6 sm:pb-3">
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => tournament.setView('overview')}
              className="apple-btn min-w-0 text-left"
            >
              <p className="text-[12px] font-medium text-tertiary">Ginkle’s dinner</p>
              <h1 className="truncate text-[17px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
                Asian Bracket
              </h1>
            </button>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={tournament.undo}
                disabled={!tournament.canUndo}
                className="apple-btn inline-flex h-9 items-center gap-1 rounded-full bg-white/8 px-3 text-[13px] font-medium text-ink ring-1 ring-cyan/25 disabled:opacity-35"
              >
                <Undo2 size={14} />
                Undo
              </button>
              <button
                type="button"
                onClick={confirmReset}
                className="apple-btn inline-flex h-9 items-center gap-1 rounded-full bg-white/8 px-3 text-[13px] font-medium text-ink ring-1 ring-cyan/25"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <div className="inline-flex rounded-full bg-fill p-0.5">
              <button
                type="button"
                onClick={() => tournament.setView(tournament.complete && !tournament.currentMatch ? 'result' : 'vote')}
                className={`apple-btn rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                  tournament.view === 'vote' ? 'bg-cyan text-[#0b0718] shadow-[0_0_14px_rgba(0,240,255,0.35)]' : 'text-secondary'
                }`}
              >
                Vote
              </button>
              <button
                type="button"
                onClick={() => tournament.setView('bracket')}
                className={`apple-btn rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                  tournament.view === 'bracket' ? 'bg-cyan text-[#0b0718] shadow-[0_0_14px_rgba(0,240,255,0.35)]' : 'text-secondary'
                }`}
              >
                Bracket
              </button>
              {tournament.complete ? (
                <button
                  type="button"
                  onClick={() => tournament.setView('result')}
                  className={`apple-btn rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                    tournament.view === 'result' ? 'bg-gold text-[#0b0718] shadow-[0_0_14px_rgba(255,209,102,0.35)]' : 'text-secondary'
                  }`}
                >
                  Champion
                </button>
              ) : null}
            </div>
            <span className="ml-auto text-[13px] font-medium text-tertiary">
              {tournament.completed} / 15
            </span>
          </div>
        </header>
      )}

      <main className={`px-3 sm:px-6 ${voting ? 'flex min-h-0 flex-1 flex-col py-2 sm:py-4' : 'flex-1 py-3 sm:py-5'} ${overview ? 'safe-top safe-bottom flex items-center' : ''}`}>
        {overview ? (
          <OverviewTour
            completed={tournament.completed}
            complete={tournament.complete}
            onStart={tournament.startVoting}
          />
        ) : null}

        {tournament.view === 'vote' && tournament.currentMatch ? (
          <MatchupVote
            match={tournament.currentMatch}
            picks={tournament.picks}
            onPick={tournament.pickWinner}
          />
        ) : null}

        {tournament.view === 'vote' && !tournament.currentMatch && tournament.complete ? (
          <div className="apple-card rounded-[28px] p-8 text-center">
            <p className="text-[28px] font-semibold tracking-[-0.03em] text-ink">The bracket is complete.</p>
            <button
              type="button"
              className="apple-btn neon-cta mt-4 h-12 rounded-full px-5 text-[17px] font-medium"
              onClick={() => tournament.setView('result')}
            >
              See the champion
            </button>
          </div>
        ) : null}

        {tournament.view === 'bracket' ? (
          <BracketView
            picks={tournament.picks}
            currentMatchId={tournament.currentMatch?.id}
            onJump={tournament.jumpToMatch}
          />
        ) : null}

        {tournament.view === 'result' && tournament.champion ? (
          <ChampionResult
            champion={tournament.champion}
            picks={tournament.picks}
            onReviewBracket={() => tournament.setView('bracket')}
          />
        ) : null}
      </main>

      {voting || overview ? null : (
        <footer className="safe-bottom mt-8 px-3 pb-4 text-center text-[12px] text-tertiary sm:px-6">
          Dish photos from Wikimedia Commons, Unsplash, and Pexels.
        </footer>
      )}

      {tournament.celebration ? (
        <RoundComplete
          milestone={tournament.celebration}
          onDismiss={tournament.dismissCelebration}
        />
      ) : null}
    </div>
  )
}
