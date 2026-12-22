import { useEffect, useState } from 'react'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import type { Cuisine } from '../data/cuisines'
import { downloadBlob, renderBracketPng } from '../lib/exportBracket'
import type { Picks } from '../lib/bracket'

interface ChampionResultProps {
  champion: Cuisine
  picks: Picks
  name: string
  onNameChange: (name: string) => void
  onReviewBracket: () => void
}

export function ChampionResult({
  champion,
  picks,
  name,
  onNameChange,
  onReviewBracket,
}: ChampionResultProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [blob, setBlob] = useState<Blob | null>(null)
  const [status, setStatus] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [canShare] = useState(() => {
    try {
      const file = new File([new Blob()], 'probe.png', { type: 'image/png' })
      return Boolean(navigator.canShare?.({ files: [file] }))
    } catch {
      return false
    }
  })

  useEffect(() => {
    let alive = true
    let objectUrl: string | null = null
    setStatus('Drawing your bracket…')
    setError('')
    renderBracketPng(picks, name)
      .then((nextBlob) => {
        if (!alive) return
        objectUrl = URL.createObjectURL(nextBlob)
        setBlob(nextBlob)
        setPreviewUrl(objectUrl)
        setStatus('')
      })
      .catch((err: unknown) => {
        if (!alive) return
        setError(err instanceof Error ? err.message : 'Could not draw the bracket')
        setStatus('')
      })

    return () => {
      alive = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [picks, name])

  const filename = `ginkles-asian-bracket${name.trim() ? `-${name.trim().replace(/\s+/g, '-').toLowerCase()}` : ''}.png`

  const copyImage = async () => {
    if (!blob) return
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ])
      setStatus('Copied. Paste it into the group chat.')
    } catch {
      setStatus('Copy is blocked here. Long-press the image, or use Save PNG.')
    }
  }

  const saveImage = () => {
    if (!blob) return
    downloadBlob(blob, filename)
    setStatus('PNG saved.')
  }

  const shareImage = async () => {
    if (!blob) return
    const file = new File([blob], filename, { type: 'image/png' })
    try {
      await navigator.share({
        files: [file],
        title: 'Ginkles Asian Bracket',
        text: `${champion.name} won the Ginkles Asian Bracket.`,
      })
      setStatus('Shared.')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setStatus('Share is unavailable. Use Copy or Save instead.')
    }
  }

  return (
    <section className="space-y-5">
      <div className="editorial-card overflow-hidden rounded-[1.75rem]">
        <div className="relative">
          <img
            src={champion.photo}
            alt={`${champion.dish}, signature dish of the champion ${champion.name}`}
            className="dish-photo h-72 w-full object-cover sm:h-[28rem]"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-5 pb-5 pt-16 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">Champion · Toronto</p>
            <h2 className="mt-1 font-display text-4xl leading-none sm:text-6xl">{champion.name}</h2>
            <p className="mt-2 text-base text-white/90">{champion.dish}</p>
          </div>
        </div>
        <div className="space-y-3 p-5">
          <p className="text-sm text-ink/65">
            Seed {champion.seed} takes the Ginkles Asian Bracket.
          </p>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-sage">
              Your name on the card
            </span>
            <input
              value={name}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="Optional"
              className="w-full rounded-full border border-black/8 bg-white px-4 py-2 outline-none ring-terra/30 focus:ring-2"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyImage}
          disabled={!blob}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-white disabled:opacity-50"
        >
          <Copy size={16} />
          Copy Image
        </button>
        <button
          type="button"
          onClick={saveImage}
          disabled={!blob}
          className="inline-flex items-center gap-2 rounded-full bg-terra px-4 py-2.5 text-white disabled:opacity-50"
        >
          <Download size={16} />
          Save PNG
        </button>
        {canShare ? (
          <button
            type="button"
            onClick={shareImage}
            disabled={!blob}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-ink ring-1 ring-black/8 disabled:opacity-50"
          >
            <Share2 size={16} />
            Share Image
          </button>
        ) : null}
        <button
          type="button"
          onClick={onReviewBracket}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-ink ring-1 ring-black/8"
        >
          Review bracket
        </button>
      </div>

      {status ? (
        <p className="inline-flex items-center gap-2 text-sm text-ink">
          {status.startsWith('Drawing') ? null : <Check size={16} />}
          {status}
        </p>
      ) : null}
      {error ? <p className="text-sm text-terra">{error}</p> : null}

      <div className="editorial-card overflow-hidden rounded-[1.5rem] p-3">
        <p className="mb-2 px-1 text-sm text-ink/60">
          Your share card. On a phone, long-press the image to copy or save.
        </p>
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Completed Ginkles Asian Bracket share card"
            className="w-full rounded-2xl"
          />
        ) : (
          <div className="flex h-48 items-center justify-center text-sm text-ink/55">
            Preparing the championship card…
          </div>
        )}
      </div>
    </section>
  )
}
