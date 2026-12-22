import { useEffect, useRef, type CSSProperties } from 'react'
import type { RoundMilestone } from '../lib/milestones'

interface RoundCompleteProps {
  milestone: RoundMilestone
  onDismiss: () => void
}

const ACCENT: Record<RoundMilestone['accent'], { ring: string; text: string; glow: string; bar: string }> = {
  cyan: {
    ring: 'border-cyan',
    text: 'text-cyan',
    glow: 'shadow-[0_0_40px_rgba(0,240,255,0.35)]',
    bar: 'bg-cyan',
  },
  violet: {
    ring: 'border-violet',
    text: 'text-violet',
    glow: 'shadow-[0_0_40px_rgba(157,78,221,0.4)]',
    bar: 'bg-violet',
  },
  magenta: {
    ring: 'border-magenta',
    text: 'text-magenta',
    glow: 'shadow-[0_0_40px_rgba(255,46,147,0.4)]',
    bar: 'bg-magenta',
  },
  gold: {
    ring: 'border-gold',
    text: 'text-gold',
    glow: 'shadow-[0_0_40px_rgba(255,209,102,0.38)]',
    bar: 'bg-gold',
  },
}

const CONFETTI = [
  { left: '6%', delay: '0ms', dx: '-22px', rot: '42deg', color: '#00F0FF' },
  { left: '14%', delay: '80ms', dx: '18px', rot: '-28deg', color: '#FF2E93' },
  { left: '22%', delay: '40ms', dx: '-14px', rot: '64deg', color: '#FFD166' },
  { left: '30%', delay: '120ms', dx: '24px', rot: '-50deg', color: '#9D4EDD' },
  { left: '38%', delay: '20ms', dx: '-10px', rot: '36deg', color: '#00F0FF' },
  { left: '46%', delay: '100ms', dx: '20px', rot: '-44deg', color: '#FF2E93' },
  { left: '54%', delay: '60ms', dx: '-18px', rot: '58deg', color: '#FFD166' },
  { left: '62%', delay: '140ms', dx: '16px', rot: '-32deg', color: '#9D4EDD' },
  { left: '70%', delay: '30ms', dx: '-24px', rot: '48deg', color: '#00F0FF' },
  { left: '78%', delay: '160ms', dx: '12px', rot: '-70deg', color: '#FFD166' },
  { left: '86%', delay: '180ms', dx: '-20px', rot: '24deg', color: '#FF2E93' },
  { left: '94%', delay: '150ms', dx: '22px', rot: '-18deg', color: '#00F0FF' },
  { left: '10%', delay: '90ms', dx: '10px', rot: '80deg', color: '#FF2E93' },
  { left: '50%', delay: '50ms', dx: '-8px', rot: '-60deg', color: '#FFD166' },
  { left: '74%', delay: '110ms', dx: '14px', rot: '30deg', color: '#9D4EDD' },
  { left: '90%', delay: '70ms', dx: '-16px', rot: '-40deg', color: '#00F0FF' },
]

export function RoundComplete({ milestone, onDismiss }: RoundCompleteProps) {
  const accent = ACCENT[milestone.accent]
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    const timer = window.setTimeout(() => onDismissRef.current(), 2400)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onDismissRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [milestone.id])

  return (
    <div
      className="round-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#0b0718]/72 px-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-complete-title"
      onClick={onDismiss}
    >
      <div className="round-confetti pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI.map((piece, index) => (
          <span
            key={`${piece.left}-${index}`}
            className="absolute top-[18%] h-3.5 w-2 rounded-sm shadow-[0_0_8px_currentColor]"
            style={{
              left: piece.left,
              background: piece.color,
              animationDelay: piece.delay,
              '--dx': piece.dx,
              '--rot': piece.rot,
            } as CSSProperties}
          />
        ))}
      </div>

      <div
        className={`round-card relative w-full max-w-sm overflow-hidden rounded-[28px] border bg-[#130d26]/92 px-6 py-7 text-center ${accent.ring} ${accent.glow}`}
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className={`round-ring absolute left-1/2 top-10 h-28 w-28 -translate-x-1/2 rounded-full border-2 ${accent.ring}`} />
          <div className={`round-burst absolute left-1/2 top-6 h-36 w-36 -translate-x-1/2 rounded-full border border-dashed ${accent.ring} opacity-70`} />
        </div>

        <p className={`relative text-[13px] font-semibold uppercase tracking-[0.18em] ${accent.text}`}>
          Round complete
        </p>
        <h2 id="round-complete-title" className="relative mt-2 text-[30px] font-semibold leading-tight tracking-[-0.03em] text-ink">
          {milestone.unlocked}
        </h2>
        <p className={`relative mt-2 text-[20px] font-semibold tracking-[-0.02em] ${accent.text}`}>
          {milestone.hype}
        </p>
        <p className="relative mx-auto mt-2 max-w-[18rem] text-[15px] leading-snug text-secondary">
          {milestone.detail}
        </p>

        <div className="relative mt-5">
          <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium text-tertiary">
            <span>Bracket progress</span>
            <span>{milestone.completed} / 31</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-fill">
            <div
              className={`round-progress-fill h-full origin-left rounded-full ${accent.bar}`}
              style={{ width: `${(milestone.completed / 31) * 100}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="apple-btn neon-cta relative mt-6 h-12 w-full rounded-full text-[17px] font-semibold"
        >
          Keep Going
        </button>
      </div>
    </div>
  )
}
