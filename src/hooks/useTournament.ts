import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  MATCH_BY_ID,
  applyPick,
  championOf,
  completedCount,
  firstOpenMatch,
  isComplete,
  isMatchReady,
  nextOpenMatch,
  sanitizePicks,
  type Picks,
} from '../lib/bracket'
import { milestoneForCount, type RoundMilestone } from '../lib/milestones'

const STORAGE_KEY = 'ginkles-asian-bracket-v1'

export type ViewId = 'overview' | 'vote' | 'bracket' | 'result'

interface StoredState {
  picks: Picks
  history: Picks[]
  currentMatchId: string | null
}

function loadState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { picks: {}, history: [], currentMatchId: firstOpenMatch({})?.id ?? null }
    }
    const parsed = JSON.parse(raw) as Partial<StoredState>
    const picks = sanitizePicks(parsed.picks ?? {})
    const history = Array.isArray(parsed.history)
      ? parsed.history.map((entry) => sanitizePicks(entry ?? {}))
      : []
    const current =
      parsed.currentMatchId && MATCH_BY_ID[parsed.currentMatchId]
        ? parsed.currentMatchId
        : (firstOpenMatch(picks)?.id ?? null)
    return {
      picks,
      history,
      currentMatchId: current,
    }
  } catch {
    return { picks: {}, history: [], currentMatchId: firstOpenMatch({})?.id ?? null }
  }
}

export function useTournament() {
  const initial = useMemo(() => loadState(), [])
  const [picks, setPicks] = useState<Picks>(initial.picks)
  const [history, setHistory] = useState<Picks[]>(initial.history)
  const [currentMatchId, setCurrentMatchId] = useState<string | null>(initial.currentMatchId)
  const [view, setView] = useState<ViewId>('overview')
  const [celebration, setCelebration] = useState<RoundMilestone | null>(null)

  useEffect(() => {
    const payload: StoredState = { picks, history, currentMatchId }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }, [picks, history, currentMatchId])

  const currentMatch = currentMatchId ? MATCH_BY_ID[currentMatchId] : null
  const complete = isComplete(picks)
  const champion = championOf(picks)

  const pickWinner = (winnerId: string) => {
    if (celebration || !currentMatch || !isMatchReady(currentMatch, picks)) return
    const next = applyPick(picks, currentMatch.id, winnerId)
    const previousCount = completedCount(picks)
    const nextCount = completedCount(next)
    setHistory((prev) => [...prev, picks])
    setPicks(next)
    if (nextCount > previousCount) {
      setCelebration(milestoneForCount(nextCount))
    }
    if (isComplete(next)) {
      setCurrentMatchId('champ')
      setView('result')
      return
    }
    const upcoming = nextOpenMatch(next, currentMatch.id)
    setCurrentMatchId(upcoming?.id ?? null)
    setView('vote')
  }

  const undo = () => {
    if (history.length === 0) return
    const previous = history[history.length - 1]
    setCelebration(null)
    setHistory(history.slice(0, -1))
    setPicks(previous)
    const open = firstOpenMatch(previous)
    setCurrentMatchId(open?.id ?? currentMatchId)
    setView(isComplete(previous) ? 'result' : 'vote')
  }

  const jumpToMatch = (matchId: string) => {
    const match = MATCH_BY_ID[matchId]
    if (!match || !isMatchReady(match, picks)) return
    setCurrentMatchId(matchId)
    setView('vote')
  }

  const reset = () => {
    setCelebration(null)
    setHistory((prev) => [...prev, picks])
    setPicks({})
    setCurrentMatchId(firstOpenMatch({})?.id ?? null)
    setView('overview')
  }

  const dismissCelebration = useCallback(() => {
    setCelebration(null)
  }, [])

  const startVoting = () => {
    if (isComplete(picks)) {
      setView('result')
      return
    }
    const open = firstOpenMatch(picks)
    setCurrentMatchId(open?.id ?? currentMatchId)
    setView('vote')
  }

  return {
    picks,
    view,
    setView,
    currentMatch,
    complete,
    champion,
    completed: completedCount(picks),
    canUndo: history.length > 0,
    celebration,
    pickWinner,
    undo,
    jumpToMatch,
    reset,
    startVoting,
    dismissCelebration,
  }
}
