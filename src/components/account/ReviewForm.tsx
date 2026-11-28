import { useState, type FormEvent } from 'react'
import { createReview } from '../../account/reviewStore'
import type { AspectRatings } from '../../account/types'
import { getGoogleWriteReviewUrl } from '../../data/reviews'
import { Button } from '../ui/Button'
import { StarRating } from './StarRating'

type ReviewFormProps = {
  appointmentId: string
  userId: string
  clientName: string
  onSaved: () => void
  onCancel: () => void
}

const emptyAspects: AspectRatings = {
  service: 5,
  specialist: 5,
  atmosphere: 5,
}

async function copyReviewText(title: string, body: string, rating: number) {
  const lines = [
    title.trim() ? title.trim() : null,
    body.trim(),
    '',
    `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} (${rating}/5)`,
  ].filter((line): line is string => line !== null)

  const text = lines.join('\n')
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

function openGoogleReview() {
  const url = getGoogleWriteReviewUrl()
  const win = window.open(url, '_blank', 'noopener,noreferrer')
  if (!win) {
    // popup blocked — navigate same tab as last resort
    window.location.assign(url)
  }
}

export function ReviewForm({
  appointmentId,
  userId,
  clientName,
  onSaved,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(5)
  const [aspects, setAspects] = useState<AspectRatings>(emptyAspects)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ copied: boolean } | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const result = createReview(
      { appointmentId, rating, title, body, aspects },
      { userId, clientName },
    )
    if (!result.ok) {
      setError(result.error)
      return
    }

    const copied = await copyReviewText(title, body, rating)
    openGoogleReview()
    setDone({ copied })
  }

  if (done) {
    return (
      <div
        className="mt-4 space-y-4 border border-champagne/40 bg-champagne/5 p-4 sm:p-5"
        role="status"
      >
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-taupe">
          Recenzie salvată
        </p>
        <p className="text-sm leading-relaxed text-text">
          Am deschis Google Maps pe pagina de recenzie pentru Viva Stil.
          {done.copied
            ? ' Textxtul tău e în clipboard — lipește-l pe Google (Ctrl+V / ⌘V) și publică.'
            : ' Copiază textul din cont și lipește-l în formularul Google.'}
        </p>
        <p className="text-xs leading-relaxed text-muted">
          Google nu permite publicarea automată din site — trebuie confirmată din
          contul tău Google.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            href={getGoogleWriteReviewUrl()}
            target="_blank"
            rel="noopener noreferrer"
            size="md"
          >
            Deschide din nou Google Maps
          </Button>
          <Button type="button" variant="secondary" size="md" onClick={onSaved}>
            Gata
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-4 border border-champagne/40 bg-champagne/5 p-4 sm:p-5"
      noValidate
    >
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-taupe">
        Lasă o recenzie
      </p>
      <p className="text-xs leading-relaxed text-muted">
        După ce apeși publică, te ducem pe Google Maps ca să apară recenzia și
        acolo (cu contul tău Google).
      </p>

      <StarRating label="Rating general" value={rating} onChange={setRating} size={26} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StarRating
          label="Serviciu"
          value={aspects.service}
          onChange={(v) => setAspects((a) => ({ ...a, service: v }))}
          size={18}
        />
        <StarRating
          label="Specialist"
          value={aspects.specialist}
          onChange={(v) => setAspects((a) => ({ ...a, specialist: v }))}
          size={18}
        />
        <StarRating
          label="Atmosferă"
          value={aspects.atmosphere}
          onChange={(v) => setAspects((a) => ({ ...a, atmosphere: v }))}
          size={18}
        />
      </div>

      <label className="block">
        <span className="text-[0.7rem] uppercase tracking-[0.16em] text-taupe">
          Titlu
        </span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1.5 w-full border border-line bg-bg px-4 py-3 text-text outline-none focus:border-champagne"
          placeholder="Ex. Experiență excelentă"
        />
      </label>

      <label className="block">
        <span className="text-[0.7rem] uppercase tracking-[0.16em] text-taupe">
          Review detaliat *
        </span>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          className="mt-1.5 w-full resize-y border border-line bg-bg px-4 py-3 text-text outline-none focus:border-champagne"
          placeholder="Spune-ne cum a fost vizita, ce ți-a plăcut, ce putem îmbunătăți…"
          required
        />
      </label>

      {error ? (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="md">
          Publică pe Google Maps
        </Button>
        <Button type="button" variant="secondary" size="md" onClick={onCancel}>
          Anulează
        </Button>
      </div>
    </form>
  )
}
