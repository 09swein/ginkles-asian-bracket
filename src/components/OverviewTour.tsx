import { useState } from 'react'

interface OverviewTourProps {
  completed: number
  complete: boolean
  onStart: () => void
}

const STEPS = [
  {
    title: '16 plates enter',
    body: 'One hungry legend.',
  },
  {
    title: 'Four brackets clash',
    body: 'Japanese. Chinese. Korean. Southeast.',
  },
  {
    title: 'Tap. Repeat.',
    body: 'Pick a plate. Feast.',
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
        <h1 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[44px]">
          What should Ginkle Eat?
        </h1>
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

        <h2 className="mt-1 text-center text-[28px] font-semibold tracking-[-0.03em] text-ink">
          {current.title}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-center text-[17px] leading-snug text-secondary">
          {current.body}
        </p>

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
