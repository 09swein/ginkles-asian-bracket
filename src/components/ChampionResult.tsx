import { useEffect, useState } from 'react'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import type { Cuisine } from '../data/cuisines'
import { downloadBlob, renderBracketPng } from '../lib/exportBracket'
import type { Picks } from '../lib/bracket'

interface ChampionResultProps {
  champion: Cuisine
  picks: Picks
  onReviewBracket: () => void
}

export function ChampionResult({
  champion,
  picks,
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
    setStatus('Drawing the bracket…')
    setError('')
    renderBracketPng(picks)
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
  }, [picks])

  const filename = 'ginkles-asian-bracket.png'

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
        text: `${champion.dish} is Ginkle’s winning dish.`,
      })
      setStatus('Shared.')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setStatus('Share is unavailable. Use Copy or Save instead.')
    }
  }

  return (
    <section className="space-y-5">
      <div className="apple-card overflow-hidden rounded-[28px]">
        <div className="relative">
          <img
            src={champion.photo}
            alt={`${champion.dish}, Ginkle’s winning dish`}
            className="dish-photo h-64 w-full object-cover object-center sm:h-[26rem]"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-5 pb-5 pt-16 text-white">
            <p className="text-[13px] font-medium text-gold [text-shadow:0_1px_10px_rgba(0,0,0,0.85)]">Ginkle’s winning dish</p>
            <h2 className="mt-1 text-[34px] font-semibold leading-none tracking-[-0.03em] sm:text-[48px]">
              {champion.dish}
            </h2>
            <p className="mt-2 text-[17px] text-white/90">{champion.name}</p>
          </div>
        </div>
        <div className="px-5 py-4">
          <p className="text-[15px] text-secondary">
            {champion.name} takes the Ginkles Asian Bracket.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyImage}
          disabled={!blob}
          className="apple-btn neon-cta inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold disabled:opacity-45"
        >
          <Copy size={16} />
          Copy Image
        </button>
        <button
          type="button"
          onClick={saveImage}
          disabled={!blob}
          className="apple-btn inline-flex h-11 items-center gap-2 rounded-full bg-magenta px-4 text-[15px] font-semibold text-white shadow-[0_0_16px_rgba(255,46,147,0.35)] disabled:opacity-45"
        >
          <Download size={16} />
          Save PNG
        </button>
        {canShare ? (
          <button
            type="button"
            onClick={shareImage}
            disabled={!blob}
            className="apple-btn inline-flex h-11 items-center gap-2 rounded-full bg-white/8 px-4 text-[15px] font-medium text-ink ring-1 ring-cyan/25 disabled:opacity-45"
          >
            <Share2 size={16} />
            Share Image
          </button>
        ) : null}
        <button
          type="button"
          onClick={onReviewBracket}
          className="apple-btn inline-flex h-11 items-center gap-2 rounded-full bg-white/8 px-4 text-[15px] font-medium text-ink ring-1 ring-cyan/25"
        >
          Review bracket
        </button>
      </div>

      {status ? (
        <p className="inline-flex items-center gap-2 text-[15px] text-ink">
          {status.startsWith('Drawing') ? null : <Check size={16} />}
          {status}
        </p>
      ) : null}
      {error ? <p className="text-[15px] text-magenta">{error}</p> : null}

      <div className="apple-card overflow-hidden rounded-[24px] p-3">
        <p className="mb-2 px-1 text-[13px] text-secondary">
          Share card. On a phone, long-press the image to copy or save.
        </p>
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Completed Ginkles Asian Bracket share card"
            className="w-full rounded-2xl"
          />
        ) : (
          <div className="flex h-48 items-center justify-center text-[15px] text-tertiary">
            Preparing the championship card…
          </div>
        )}
      </div>
    </section>
  )
}
