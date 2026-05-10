import { useEffect, useState } from 'react'

type InlineEditProps = {
  verdi: string
  onLagre: (v: string) => void
  klasse?: string
  plassholder?: string
  type?: 'text' | 'url' | 'date'
}

export function InlineEdit({
  verdi,
  onLagre,
  klasse = '',
  plassholder = '',
  type = 'text',
}: InlineEditProps) {
  const [tekst, setTekst] = useState(verdi)
  useEffect(() => setTekst(verdi), [verdi])
  return (
    <input
      type={type}
      value={tekst}
      onChange={(e) => setTekst(e.target.value)}
      onBlur={() => tekst !== verdi && onLagre(tekst)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
      }}
      placeholder={plassholder}
      className={`w-full rounded bg-transparent outline-none focus:bg-white/70 focus:ring-2 focus:ring-coral-300/50 ${klasse}`}
    />
  )
}

type InlineTextareaProps = {
  verdi: string
  onLagre: (v: string) => void
  plassholder?: string
  rows?: number
}

export function InlineTextarea({
  verdi,
  onLagre,
  plassholder = '',
  rows,
}: InlineTextareaProps) {
  const [tekst, setTekst] = useState(verdi)
  useEffect(() => setTekst(verdi), [verdi])
  return (
    <textarea
      value={tekst}
      onChange={(e) => setTekst(e.target.value)}
      onBlur={() => tekst !== verdi && onLagre(tekst)}
      placeholder={plassholder}
      rows={rows ?? Math.max(2, tekst.split('\n').length)}
      className="w-full resize-none rounded-lg bg-stone-50 px-3 py-2 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-coral-300/50 focus:outline-none"
    />
  )
}
