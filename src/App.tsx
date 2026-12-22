import { RotateCcw, Undo2 } from 'lucide-react'
import { BracketView } from './components/BracketView'
import { ChampionResult } from './components/ChampionResult'
import { MatchupVote } from './components/MatchupVote'
import { useTournament } from './hooks/useTournament'

export default function App() {
  const tournament = useTournament()
  const voting = tournament.view === 'vote' && Boolean(tournament.currentMatch)

  const confirmReset = () => {
    if (tournament.completed === 0 || window.confirm('Start a new bracket? Your current picks will be cleared.')) {
      tournament.reset()
    }
  }

  return (
    <div className={`relative mx-auto flex max-w-6xl flex-col px-3 sm:px-6 ${voting ? 'max-md:h-dvh max-md:overflow-hidden py-2 sm:py-4' : 'min-h-screen py-3 sm:py-5'}`}>
      <header className="mb-2 shrink-0 sm:mb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage">
              Toronto · 32 Cuisines
            </p>
            <h1 className="font-display text-[1.7rem] leading-none text-ink sm:text-5xl">
              Ginkles Asian Bracket
            </h1>
          </div>
          <label className="w-36 shrink-0 sm:w-52">
            <span className="sr-only">Your name</span>
            <input
              value={tournament.name}
              onChange={(event) => tournament.setName(event.target.value)}
              placeholder="Your name"
              className="w-full rounded-full border border-black/8 bg-white/80 px-3 py-1.5 text-sm outline-none ring-terra/30 focus:ring-2 sm:px-4 sm:py-2"
            />
          </label>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2">
          <button
            type="button"
            onClick={() => tournament.setView('vote')}
            className={`rounded-full px-3 py-1.5 text-sm ${
              tournament.view === 'vote' ? 'bg-ink text-white' : 'bg-white/80 text-ink'
            }`}
          >
            Vote
          </button>
          <button
            type="button"
            onClick={() => tournament.setView('bracket')}
            className={`rounded-full px-3 py-1.5 text-sm ${
              tournament.view === 'bracket' ? 'bg-ink text-white' : 'bg-white/80 text-ink'
            }`}
          >
            Bracket
          </button>
          {tournament.complete ? (
            <button
              type="button"
              onClick={() => tournament.setView('result')}
              className={`rounded-full px-3 py-1.5 text-sm ${
                tournament.view === 'result' ? 'bg-ink text-white' : 'bg-white/80 text-ink'
              }`}
            >
              Champion
            </button>
          ) : null}
          <button
            type="button"
            onClick={tournament.undo}
            disabled={!tournament.canUndo}
            className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-sm text-ink disabled:opacity-40"
          >
            <Undo2 size={15} />
            Undo
          </button>
          <button
            type="button"
            onClick={confirmReset}
            className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-sm text-ink"
          >
            <RotateCcw size={15} />
            Reset
          </button>
          <span className="ml-auto text-xs font-medium tracking-wide text-sage">
            {tournament.completed} / 31
          </span>
        </div>
      </header>

      <main className={voting ? 'flex min-h-0 flex-1 flex-col md:block' : ''}>
        {tournament.view === 'vote' && tournament.currentMatch ? (
          <MatchupVote
            match={tournament.currentMatch}
            picks={tournament.picks}
            onPick={tournament.pickWinner}
          />
        ) : null}

        {tournament.view === 'vote' && !tournament.currentMatch && tournament.complete ? (
          <div className="editorial-card rounded-3xl p-8 text-center">
            <p className="font-display text-3xl text-ink">The bracket is complete.</p>
            <button
              type="button"
              className="mt-4 rounded-full bg-ink px-4 py-2 text-white"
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
            name={tournament.name}
            onNameChange={tournament.setName}
            onReviewBracket={() => tournament.setView('bracket')}
          />
        ) : null}
      </main>

      {voting ? null : (
        <footer className="mt-8 text-center text-xs text-ink/45">
          Dish photos from Wikimedia Commons, Unsplash, and Pexels.
        </footer>
      )}
    </div>
  )
}
