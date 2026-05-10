import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Backpack,
  Briefcase,
  Check,
  HeartPulse,
  Plug,
  Plus,
  Shirt,
  Sparkles,
  ToyBrick,
  X,
} from 'lucide-react'
import {
  hentPakkeliste,
  lagPakkepunkt,
  oppdaterPakkepunkt,
  slettPakkepunkt,
} from './api'
import type { Pakkepunkt } from './types'
import { PAKKE_KATEGORIER } from './types'

const KATEGORI_IKON: Record<string, React.ReactNode> = {
  Dokumenter: <Briefcase size={16} />,
  Elektronikk: <Plug size={16} />,
  Klær: <Shirt size={16} />,
  Toalettsaker: <Sparkles size={16} />,
  Helse: <HeartPulse size={16} />,
  'Til barna': <ToyBrick size={16} />,
  Annet: <Backpack size={16} />,
}

type Filter = 'å pakke' | 'pakket' | 'alle'

function Pakkeliste() {
  const [punkter, setPunkter] = useState<Pakkepunkt[]>([])
  const [laster, setLaster] = useState(true)
  const [filter, setFilter] = useState<Filter>('å pakke')
  const [feil, setFeil] = useState<string | null>(null)

  async function last() {
    try {
      setFeil(null)
      setPunkter(await hentPakkeliste())
    } catch {
      setFeil('Klarte ikke laste pakkelisten.')
    } finally {
      setLaster(false)
    }
  }

  useEffect(() => {
    last()
  }, [])

  async function vekslePakket(p: Pakkepunkt) {
    await oppdaterPakkepunkt(p.id, { pakket: !p.pakket })
    last()
  }

  async function leggTil(tekst: string, kategori: string) {
    await lagPakkepunkt(tekst, kategori)
    last()
  }

  async function slett(id: number) {
    await slettPakkepunkt(id)
    last()
  }

  const filtrerte = useMemo(() => {
    if (filter === 'alle') return punkter
    if (filter === 'pakket') return punkter.filter((p) => p.pakket)
    return punkter.filter((p) => !p.pakket)
  }, [punkter, filter])

  const gruppert = useMemo(() => {
    const map = new Map<string, Pakkepunkt[]>()
    for (const k of PAKKE_KATEGORIER) map.set(k, [])
    for (const p of filtrerte) {
      if (!map.has(p.kategori)) map.set(p.kategori, [])
      map.get(p.kategori)!.push(p)
    }
    return [...map.entries()].filter(([, items]) => items.length > 0)
  }, [filtrerte])

  const totalt = punkter.length
  const pakketAntall = punkter.filter((p) => p.pakket).length
  const prosent = totalt > 0 ? Math.round((pakketAntall / totalt) * 100) : 0

  return (
    <div>
      <header className="mb-5">
        <h2 className="text-2xl font-bold text-slate-900">Pakkeliste</h2>
        <p className="mt-1 text-sm text-slate-600">
          {pakketAntall} av {totalt} pakket
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full bg-emerald-500 transition-all"
            style={{ width: `${prosent}%` }}
          />
        </div>
      </header>

      <div className="mb-5 flex flex-wrap gap-2">
        {(['å pakke', 'pakket', 'alle'] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filter === f
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-stone-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            {capitalize(f)}
          </button>
        ))}
      </div>

      {feil && (
        <div className="mb-4 rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {feil}
        </div>
      )}

      {laster ? (
        <p className="py-8 text-center text-sm text-slate-500">Laster…</p>
      ) : gruppert.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 py-12 text-center text-sm text-slate-500">
          {filter === 'pakket'
            ? 'Ingenting pakket ennå.'
            : filter === 'å pakke'
              ? '🎉 Alt er pakket!'
              : 'Tom liste.'}
        </p>
      ) : (
        <div className="space-y-4">
          {gruppert.map(([kategori, items]) => (
            <KategoriSeksjon
              key={kategori}
              kategori={kategori}
              items={items}
              onVeksle={vekslePakket}
              onSlett={slett}
              onLeggTil={(t) => leggTil(t, kategori)}
            />
          ))}
        </div>
      )}

      {filter !== 'alle' && (
        <div className="mt-6">
          <NyKategoriHurtigleggTil onLeggTil={leggTil} />
        </div>
      )}
    </div>
  )
}

function KategoriSeksjon({
  kategori,
  items,
  onVeksle,
  onSlett,
  onLeggTil,
}: {
  kategori: string
  items: Pakkepunkt[]
  onVeksle: (p: Pakkepunkt) => void
  onSlett: (id: number) => void
  onLeggTil: (tekst: string) => void
}) {
  const [ny, setNy] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function leggTil(e: React.FormEvent) {
    e.preventDefault()
    const t = ny.trim()
    if (!t) return
    onLeggTil(t)
    setNy('')
    inputRef.current?.focus()
  }

  const igjen = items.filter((p) => !p.pakket).length

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <header className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            {KATEGORI_IKON[kategori] ?? <Backpack size={16} />}
          </span>
          <h3 className="text-base font-semibold text-slate-900">{kategori}</h3>
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          {igjen > 0 ? `${igjen} igjen` : 'Ferdig ✓'}
        </span>
      </header>

      <ul className="space-y-1">
        {items.map((p) => (
          <li key={p.id} className="group flex items-center gap-2.5 py-1">
            <button
              type="button"
              onClick={() => onVeksle(p)}
              aria-label={p.pakket ? 'Marker som ikke pakket' : 'Marker som pakket'}
              className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border-2 transition ${
                p.pakket
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-stone-300 hover:border-emerald-500 hover:bg-emerald-50'
              }`}
            >
              {p.pakket && <Check size={12} strokeWidth={3} />}
            </button>
            <span
              className={`flex-1 text-sm ${p.pakket ? 'text-slate-400 line-through' : 'text-slate-800'}`}
            >
              {p.tekst}
            </span>
            <button
              type="button"
              onClick={() => onSlett(p.id)}
              aria-label="Slett"
              className="flex h-5 w-5 flex-none items-center justify-center rounded text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>

      <form
        onSubmit={leggTil}
        className="mt-3 flex gap-2 border-t border-stone-100 pt-3"
      >
        <input
          ref={inputRef}
          type="text"
          value={ny}
          onChange={(e) => setNy(e.target.value)}
          placeholder={`Legg til i ${kategori.toLowerCase()}…`}
          className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!ny.trim()}
          aria-label="Legg til"
          className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
      </form>
    </section>
  )
}

function NyKategoriHurtigleggTil({
  onLeggTil,
}: {
  onLeggTil: (tekst: string, kategori: string) => Promise<void> | void
}) {
  const [åpen, setÅpen] = useState(false)
  const [tekst, setTekst] = useState('')
  const [kategori, setKategori] = useState(PAKKE_KATEGORIER[0])

  async function lagre(e: React.FormEvent) {
    e.preventDefault()
    if (!tekst.trim()) return
    await onLeggTil(tekst.trim(), kategori)
    setTekst('')
    setÅpen(false)
  }

  if (!åpen) {
    return (
      <button
        type="button"
        onClick={() => setÅpen(true)}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800"
      >
        <Plus size={14} />
        Legg til i annen kategori
      </button>
    )
  }

  return (
    <form
      onSubmit={lagre}
      className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm"
    >
      <div className="flex gap-2">
        <select
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
          className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 text-sm focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          {PAKKE_KATEGORIER.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={tekst}
          onChange={(e) => setTekst(e.target.value)}
          placeholder="Hva skal pakkes?"
          autoFocus
          className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!tekst.trim()}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
        >
          Legg til
        </button>
        <button
          type="button"
          onClick={() => setÅpen(false)}
          aria-label="Avbryt"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
        >
          <X size={14} />
        </button>
      </div>
    </form>
  )
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default Pakkeliste
