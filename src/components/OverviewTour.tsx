import { useState } from 'react'
import { REGIONS } from '../data/cuisines'

interface OverviewTourProps {
  completed: number
  complete: boolean
  onStart: () => void
}

const STEPS = [
  {
    title: 'Ginkle’s hungry. Are you ready?',
    body: '32 iconic Asian dishes enter. Only one plate gets to feed Ginkle tonight.',
  },
  {
    title: 'Four delicious regions',
    body: 'Each region throws its own tasty showdown. Four champs crash the Final Four.',
  },
  {
    title: 'Tap. Gloat. Repeat.',
    body: 'Two plates appear. Tap the one Ginkle would actually devour. Undo if you panic.',
  },
] as const

export function OverviewTour({ completed, complete, onStart }: OverviewTourProps) {
  const [step, setStep] = useState(0)
  const last = step === STEPS.length - 1
  const current = STEPS[step]
  const startLabel = complete ? 'See the champion' : completed > 0 ? 'Continue Voting' : 'Start Voting'

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-6 py-4 sm:py-8">
      <div className="text-center">
        <p className="text-[13px] font-medium tracking-[0.14em] text-cyan uppercase">Ginkles Asian Bracket</p>
        <h1 className="mt-2 text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[44px]">
          What should Ginkle eat?
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[17px] leading-snug text-secondary">
          A neon showdown for dinner. No overthinking — just tap.
        </p>
      </div>

      <div className="apple-card rounded-[28px] p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-center gap-1" role="tablist" aria-label="Tour steps">
          {STEPS.map((item, index) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={index === step}
              aria-label={`Step ${index + 1}: ${item.title}`}
              onClick={() => setStep(index)}
              className="apple-btn flex h-8 w-8 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all duration-200 ${
                  index === step ? 'w-5 bg-cyan shadow-[0_0_10px_rgba(0,240,255,0.7)]' : 'w-2 bg-violet/50'
                }`}
              />
            </button>
          ))}
        </div>

        <p className="text-center text-[13px] font-medium text-tertiary">
          {step + 1} of {STEPS.length}
        </p>
        <h2 className="mt-1 text-center text-[28px] font-semibold tracking-[-0.03em] text-ink">
          {current.title}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-center text-[17px] leading-snug text-secondary">
          {current.body}
        </p>

        {step === 1 ? (
          <ul className="mt-5 divide-y divide-cyan/12 overflow-hidden rounded-2xl bg-canvas-2/80 ring-1 ring-cyan/15">
            {REGIONS.map((region) => (
              <li key={region.id} className="flex items-baseline justify-between gap-3 px-4 py-3">
                <span className="text-[15px] font-medium text-ink">{region.name}</span>
                <span className="text-right text-[13px] text-tertiary">{region.blurb}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {step === 2 ? (
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-canvas-2/80 px-2 py-3 ring-1 ring-cyan/15">
              <p className="text-[20px] font-semibold tracking-[-0.03em] text-cyan">32</p>
              <p className="mt-0.5 text-[12px] text-tertiary">Dishes</p>
            </div>
            <div className="rounded-2xl bg-canvas-2/80 px-2 py-3 ring-1 ring-magenta/20">
              <p className="text-[20px] font-semibold tracking-[-0.03em] text-magenta">31</p>
              <p className="mt-0.5 text-[12px] text-tertiary">Votes</p>
            </div>
            <div className="rounded-2xl bg-canvas-2/80 px-2 py-3 ring-1 ring-gold/25">
              <p className="text-[20px] font-semibold tracking-[-0.03em] text-gold">1</p>
              <p className="mt-0.5 text-[12px] text-tertiary">Winner</p>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={step === 0}
            className="apple-btn h-12 min-w-20 rounded-full bg-fill px-5 text-[17px] font-medium text-ink disabled:opacity-35"
          >
            Back
          </button>
          {last ? (
            <button
              type="button"
              onClick={onStart}
              className="apple-btn neon-cta h-12 flex-1 rounded-full px-5 text-[17px] font-semibold"
            >
              {startLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((value) => Math.min(STEPS.length - 1, value + 1))}
              className="apple-btn neon-cta h-12 flex-1 rounded-full px-5 text-[17px] font-semibold"
            >
              Next
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="apple-btn mx-auto text-[15px] font-medium text-cyan"
      >
        {complete ? 'Skip to champion' : completed > 0 ? 'Skip to voting' : 'Skip tour'}
      </button>
    </section>
  )
}
