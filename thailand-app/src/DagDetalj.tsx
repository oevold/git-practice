import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Bed,
  Check,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import { oppdaterDag, settDagStatus, slettDag } from './api'
import type { Dag, Fase, Status } from './types'
import { fasenFor, formaterDato } from './types'

type DagDetaljProps = {
  dag: Dag
  forrige: Dag | null
  neste: Dag | null
  onTilbake: () => void
  onÅpneAnnen: (id: number) => void
  onEndret: () => void
  onSlettet: () => void
}

const FARGE_TOPP: Record<Fase['farge'], string> = {
  reise: 'from-slate-100 to-slate-50',
  bangkok: 'from-amber-100 to-amber-50',
  kohtao: 'from-teal-100 to-teal-50',
}

function DagDetalj({
  dag,
  forrige,
  neste,
  onTilbake,
  onÅpneAnnen,
  onEndret,
  onSlettet,
}: DagDetaljProps) {
  const fase = fasenFor(dag.dato)
  const { ukedag, dag: dagNr, måned } = formaterDato(dag.dato)
  const [feil, setFeil] = useState<string | null>(null)

  async function lagre(endringer: Partial<Omit<Dag, 'id'>>) {
    try {
      setFeil(null)
      await oppdaterDag(dag.id, endringer)
      onEndret()
    } catch {
      setFeil('Klarte ikke lagre endring.')
    }
  }

  async function endreStatus(status: Status) {
    try {
      await settDagStatus(dag.id, status)
      onEndret()
    } catch {
      setFeil('Klarte ikke endre status.')
    }
  }

  async function slett() {
    if (!confirm('Slette denne dagen permanent? Bruk «Skjul» hvis du bare vil gjemme.')) return
    try {
      await slettDag(dag.id)
      onSlettet()
    } catch {
      setFeil('Klarte ikke slette.')
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onTilbake}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft size={16} />
          Tilbake
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => forrige && onÅpneAnnen(forrige.id)}
            disabled={!forrige}
            aria-label="Forrige dag"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => neste && onÅpneAnnen(neste.id)}
            disabled={!neste}
            aria-label="Neste dag"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {feil && (
        <div className="mb-4 rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {feil}
        </div>
      )}

      <header
        className={`mb-4 rounded-3xl bg-gradient-to-br ${FARGE_TOPP[fase.farge]} px-5 py-6`}
      >
        <div className="text-[11px] font-semibold tracking-[0.2em] text-slate-700/80 uppercase">
          {ukedag} · {dagNr}. {måned} {dag.dato.slice(0, 4)}
        </div>
        <InlineEdit
          verdi={dag.sted}
          onLagre={(v) => lagre({ sted: v })}
          klasse="mt-1 text-2xl font-bold text-slate-900"
          plassholder="Hvor er du?"
        />
        <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-700">
          <Bed size={14} className="opacity-60" />
          <InlineEdit
            verdi={dag.overnatting}
            onLagre={(v) => lagre({ overnatting: v })}
            klasse="flex-1"
            plassholder="Overnatting"
          />
        </div>
        <StatusVelger status={dag.status} onEndre={endreStatus} />
      </header>

      <div className="space-y-5">
        <Seksjon tittel="Booket" akssent="emerald">
          <InlineTextarea
            verdi={dag.booket}
            onLagre={(v) => lagre({ booket: v })}
            plassholder="Hva er booket? (fly, hotell, transfer …)"
          />
        </Seksjon>

        <Seksjon tittel="Plan" akssent="amber">
          <Liste
            verdier={dag.planer}
            onEndre={(nye) => lagre({ planer: nye })}
            plassholder="Legg til plan-punkt …"
          />
        </Seksjon>

        <Seksjon tittel="Ønsker / bucket-list" akssent="rose">
          <Liste
            verdier={dag.ønsker}
            onEndre={(nye) => lagre({ ønsker: nye })}
            plassholder="Noe dere drømmer om å gjøre denne dagen …"
            stilSomSjekkliste
          />
        </Seksjon>

        <Seksjon tittel="Notater" akssent="slate">
          <Notater
            notater={dag.notater}
            onEndre={(n) => lagre({ notater: n })}
          />
        </Seksjon>

        <section className="pt-4">
          <button
            type="button"
            onClick={slett}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
          >
            <Trash2 size={14} />
            Slett dagen permanent
          </button>
        </section>
      </div>
    </div>
  )
}

function StatusVelger({
  status,
  onEndre,
}: {
  status: Status
  onEndre: (s: Status) => void
}) {
  const valg: { id: Status; tekst: string; ikon: React.ReactNode }[] = [
    { id: 'aktiv', tekst: 'Aktiv', ikon: <RotateCcw size={12} /> },
    { id: 'utført', tekst: 'Utført', ikon: <Check size={12} strokeWidth={3} /> },
    { id: 'skjult', tekst: 'Skjult', ikon: <EyeOff size={12} /> },
  ]
  return (
    <div className="mt-3 inline-flex rounded-full bg-white/70 p-1 text-xs backdrop-blur">
      {valg.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onEndre(v.id)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${
            status === v.id
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {v.ikon}
          {v.tekst}
        </button>
      ))}
    </div>
  )
}

function Seksjon({
  tittel,
  akssent,
  children,
}: {
  tittel: string
  akssent: 'emerald' | 'amber' | 'rose' | 'slate'
  children: React.ReactNode
}) {
  const farge = {
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
    rose: 'text-rose-700',
    slate: 'text-slate-500',
  }[akssent]
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <h3 className={`mb-2 text-[11px] font-semibold tracking-[0.2em] uppercase ${farge}`}>
        {tittel}
      </h3>
      {children}
    </section>
  )
}

function InlineEdit({
  verdi,
  onLagre,
  klasse = '',
  plassholder = '',
}: {
  verdi: string
  onLagre: (v: string) => void
  klasse?: string
  plassholder?: string
}) {
  const [tekst, setTekst] = useState(verdi)
  useEffect(() => setTekst(verdi), [verdi])
  return (
    <input
      type="text"
      value={tekst}
      onChange={(e) => setTekst(e.target.value)}
      onBlur={() => tekst !== verdi && onLagre(tekst)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
      }}
      placeholder={plassholder}
      className={`w-full rounded bg-transparent outline-none focus:bg-white/70 focus:ring-2 focus:ring-amber-300/50 ${klasse}`}
    />
  )
}

function InlineTextarea({
  verdi,
  onLagre,
  plassholder = '',
}: {
  verdi: string
  onLagre: (v: string) => void
  plassholder?: string
}) {
  const [tekst, setTekst] = useState(verdi)
  useEffect(() => setTekst(verdi), [verdi])
  return (
    <textarea
      value={tekst}
      onChange={(e) => setTekst(e.target.value)}
      onBlur={() => tekst !== verdi && onLagre(tekst)}
      placeholder={plassholder}
      rows={tekst.split('\n').length || 2}
      className="w-full resize-none rounded-lg bg-stone-50 px-3 py-2 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-amber-300/50 focus:outline-none"
    />
  )
}

function Liste({
  verdier,
  onEndre,
  plassholder,
  stilSomSjekkliste = false,
}: {
  verdier: string[]
  onEndre: (nye: string[]) => void
  plassholder: string
  stilSomSjekkliste?: boolean
}) {
  const [ny, setNy] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function leggTil(e: React.FormEvent) {
    e.preventDefault()
    const t = ny.trim()
    if (!t) return
    onEndre([...verdier, t])
    setNy('')
    inputRef.current?.focus()
  }

  function fjern(i: number) {
    onEndre(verdier.filter((_, idx) => idx !== i))
  }

  function endre(i: number, t: string) {
    onEndre(verdier.map((v, idx) => (idx === i ? t : v)))
  }

  return (
    <>
      <ul className="space-y-1">
        {verdier.map((v, i) => (
          <li key={i} className="group flex items-center gap-2">
            {stilSomSjekkliste ? (
              <span className="flex h-4 w-4 flex-none rounded-md border-2 border-rose-300" />
            ) : (
              <span aria-hidden className="flex-none text-slate-400">
                •
              </span>
            )}
            <InlineEditRow
              verdi={v}
              onLagre={(t) => (t.trim() ? endre(i, t.trim()) : fjern(i))}
            />
            <button
              type="button"
              onClick={() => fjern(i)}
              aria-label="Fjern"
              className="flex h-6 w-6 flex-none items-center justify-center rounded text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={leggTil} className="mt-2 flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={ny}
          onChange={(e) => setNy(e.target.value)}
          placeholder={plassholder}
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
    </>
  )
}

function InlineEditRow({
  verdi,
  onLagre,
}: {
  verdi: string
  onLagre: (v: string) => void
}) {
  const [tekst, setTekst] = useState(verdi)
  useEffect(() => setTekst(verdi), [verdi])
  return (
    <input
      type="text"
      value={tekst}
      onChange={(e) => setTekst(e.target.value)}
      onBlur={() => tekst !== verdi && onLagre(tekst)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
      }}
      className="flex-1 rounded bg-transparent px-1 text-sm leading-relaxed text-slate-800 outline-none focus:bg-stone-50 focus:ring-2 focus:ring-amber-300/50"
    />
  )
}

function Notater({
  notater,
  onEndre,
}: {
  notater: { spørsmål: string; svar: string }[]
  onEndre: (n: { spørsmål: string; svar: string }[]) => void
}) {
  const [nyttSpm, setNyttSpm] = useState('')

  function endreSvar(i: number, svar: string) {
    onEndre(notater.map((n, idx) => (idx === i ? { ...n, svar } : n)))
  }

  function endreSpm(i: number, spørsmål: string) {
    if (!spørsmål.trim()) {
      onEndre(notater.filter((_, idx) => idx !== i))
      return
    }
    onEndre(notater.map((n, idx) => (idx === i ? { ...n, spørsmål } : n)))
  }

  function fjern(i: number) {
    onEndre(notater.filter((_, idx) => idx !== i))
  }

  function leggTil(e: React.FormEvent) {
    e.preventDefault()
    const t = nyttSpm.trim()
    if (!t) return
    onEndre([...notater, { spørsmål: t, svar: '' }])
    setNyttSpm('')
  }

  return (
    <>
      <dl className="space-y-3">
        {notater.map((n, i) => (
          <div key={i} className="group">
            <div className="flex items-center gap-2">
              <InlineEditRow
                verdi={n.spørsmål}
                onLagre={(v) => endreSpm(i, v)}
              />
              <button
                type="button"
                onClick={() => fjern(i)}
                aria-label="Fjern"
                className="flex h-6 w-6 flex-none items-center justify-center rounded text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
              >
                <X size={14} />
              </button>
            </div>
            <InlineTextarea
              verdi={n.svar}
              onLagre={(v) => endreSvar(i, v)}
              plassholder="Skriv svar…"
            />
          </div>
        ))}
      </dl>
      <form onSubmit={leggTil} className="mt-3 flex gap-2 border-t border-stone-100 pt-3">
        <input
          type="text"
          value={nyttSpm}
          onChange={(e) => setNyttSpm(e.target.value)}
          placeholder="Nytt spørsmål å svare på senere…"
          className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!nyttSpm.trim()}
          aria-label="Legg til spørsmål"
          className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
      </form>
    </>
  )
}

export default DagDetalj
