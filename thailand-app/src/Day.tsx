import { useEffect, useRef, useState } from 'react'
import { Bed, Check, EyeOff, MoreVertical, RotateCcw, Trash2 } from 'lucide-react'
import type { Dag, Fase, Status } from './types'
import { formaterDato } from './types'

type DayProps = {
  dag: Dag
  fase: Fase
  onSettStatus: (status: Status) => void
  onSlett: () => void
  onÅpne: () => void
}

const FARGE_KLASSER: Record<
  Fase['farge'],
  { kant: string; daterag: string; akssent: string }
> = {
  reise: {
    kant: 'border-l-slate-400',
    daterag: 'text-slate-500',
    akssent: 'bg-slate-100 text-slate-700',
  },
  bangkok: {
    kant: 'border-l-amber-500',
    daterag: 'text-amber-700',
    akssent: 'bg-amber-50 text-amber-800',
  },
  kohtao: {
    kant: 'border-l-teal-500',
    daterag: 'text-teal-700',
    akssent: 'bg-teal-50 text-teal-800',
  },
}

function Day({ dag, fase, onSettStatus, onSlett, onÅpne }: DayProps) {
  const { ukedag, dag: dagNr, måned } = formaterDato(dag.dato)
  const f = FARGE_KLASSER[fase.farge]
  const [menyÅpen, setMenyÅpen] = useState(false)
  const menyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menyÅpen) return
    function lukkVedKlikkUtenfor(e: MouseEvent) {
      if (menyRef.current && !menyRef.current.contains(e.target as Node)) {
        setMenyÅpen(false)
      }
    }
    document.addEventListener('mousedown', lukkVedKlikkUtenfor)
    return () => document.removeEventListener('mousedown', lukkVedKlikkUtenfor)
  }, [menyÅpen])

  const harBooket = dag.booket.trim() !== ''
  const fyltNotater = dag.notater.filter((n) => n.svar.trim() !== '')
  const tommeNotater = dag.notater.filter((n) => n.svar.trim() === '')

  const erUtført = dag.status === 'utført'
  const erSkjult = dag.status === 'skjult'

  return (
    <article
      onClick={onÅpne}
      className={`relative cursor-pointer rounded-2xl border border-slate-200 border-l-4 bg-white shadow-sm transition hover:border-slate-300 hover:shadow-md ${f.kant} ${
        erUtført ? 'opacity-70' : ''
      } ${erSkjult ? 'opacity-50' : ''}`}
    >
      <header className="flex items-start justify-between gap-2 border-b border-slate-100 px-4 pt-4 pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-semibold uppercase tracking-wider ${f.daterag}`}
            >
              {ukedag} · {dagNr}. {måned}
            </span>
            {erUtført && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                <Check size={10} strokeWidth={3} />
                Utført
              </span>
            )}
            {erSkjult && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                <EyeOff size={10} />
                Skjult
              </span>
            )}
          </div>
          <h2
            className={`mt-1 text-lg leading-tight font-semibold text-slate-900 ${
              erUtført || erSkjult ? 'line-through decoration-slate-400 decoration-1' : ''
            }`}
          >
            {dag.sted}
          </h2>
          {dag.overnatting && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-600">
              <Bed size={12} className="opacity-60" />
              <span>{dag.overnatting}</span>
            </div>
          )}
        </div>

        <div className="relative" ref={menyRef} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setMenyÅpen((v) => !v)
            }}
            aria-label="Flere valg"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <MoreVertical size={16} />
          </button>
          {menyÅpen && (
            <div className="absolute right-0 z-10 mt-1 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              {dag.status !== 'aktiv' && (
                <MenyValg
                  ikon={<RotateCcw size={14} />}
                  tekst="Sett aktiv"
                  onClick={() => {
                    onSettStatus('aktiv')
                    setMenyÅpen(false)
                  }}
                />
              )}
              {dag.status !== 'utført' && (
                <MenyValg
                  ikon={<Check size={14} />}
                  tekst="Marker utført"
                  onClick={() => {
                    onSettStatus('utført')
                    setMenyÅpen(false)
                  }}
                />
              )}
              {dag.status !== 'skjult' && (
                <MenyValg
                  ikon={<EyeOff size={14} />}
                  tekst="Skjul"
                  onClick={() => {
                    onSettStatus('skjult')
                    setMenyÅpen(false)
                  }}
                />
              )}
              <div className="border-t border-slate-100" />
              <MenyValg
                ikon={<Trash2 size={14} />}
                tekst="Slett"
                fareModus
                onClick={() => {
                  setMenyÅpen(false)
                  onSlett()
                }}
              />
            </div>
          )}
        </div>
      </header>

      <div className="space-y-3 px-4 py-3">
        {harBooket && (
          <section>
            <div
              className={`mb-1.5 inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${f.akssent}`}
            >
              <Check size={10} strokeWidth={3} />
              Booket
            </div>
            <p className="text-sm leading-relaxed text-slate-800">{dag.booket}</p>
          </section>
        )}

        {dag.planer.length > 0 && (
          <section>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Plan
            </div>
            <ul className="space-y-1">
              {dag.planer.map((p, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-sm leading-relaxed text-slate-700"
                >
                  <span aria-hidden className="text-slate-400">
                    •
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {fyltNotater.length > 0 && (
          <section>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Notater
            </div>
            <dl className="space-y-1.5">
              {fyltNotater.map((n, i) => (
                <div key={i} className="text-sm">
                  <dt className="text-xs font-medium text-slate-600">
                    {n.spørsmål}
                  </dt>
                  <dd className="mt-0.5 text-slate-800">{n.svar}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {tommeNotater.length > 0 && (
          <section>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Å fylle inn
            </div>
            <ul className="space-y-0.5">
              {tommeNotater.map((n, i) => (
                <li key={i} className="text-xs text-slate-400 italic">
                  {n.spørsmål}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}

function MenyValg({
  ikon,
  tekst,
  onClick,
  fareModus = false,
}: {
  ikon: React.ReactNode
  tekst: string
  onClick: () => void
  fareModus?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-slate-50 ${
        fareModus ? 'text-red-700 hover:bg-red-50' : 'text-slate-700'
      }`}
    >
      <span className={fareModus ? 'text-red-500' : 'text-slate-400'}>{ikon}</span>
      {tekst}
    </button>
  )
}

export default Day
