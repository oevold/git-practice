import { useEffect, useMemo, useState } from 'react'
import { Backpack, Bed, Home, ListChecks, Plane } from 'lucide-react'
import Day from './Day'
import DagDetalj from './DagDetalj'
import Hjem from './Hjem'
import Hoteller from './Hoteller'
import Fly from './Fly'
import Pakkeliste from './Pakkeliste'
import { hentDager, settDagStatus, slettDag } from './api'
import type { Dag, Fase, Status } from './types'
import { fasenFor } from './types'

type Fane = 'hjem' | 'plan' | 'hoteller' | 'fly' | 'pakkeliste'
type Filter = 'aktive' | 'utførte' | 'skjulte' | 'alle'

function App() {
  const [dager, setDager] = useState<Dag[]>([])
  const [laster, setLaster] = useState(true)
  const [feil, setFeil] = useState<string | null>(null)
  const [fane, setFane] = useState<Fane>('hjem')
  const [filter, setFilter] = useState<Filter>('aktive')
  const [valgtDagId, setValgtDagId] = useState<number | null>(null)

  async function last() {
    try {
      setFeil(null)
      const data = await hentDager()
      setDager(data)
    } catch {
      setFeil('Klarte ikke koble til backend. Sjekk at den kjører på port 8000.')
    } finally {
      setLaster(false)
    }
  }

  useEffect(() => {
    last()
  }, [])

  async function endreStatus(id: number, status: Status) {
    await settDagStatus(id, status)
    last()
  }

  async function fjernDag(id: number) {
    if (!confirm('Slette denne dagen permanent? Bruk «Skjul» hvis du bare vil gjemme den.')) return
    await slettDag(id)
    last()
  }

  const filtrerteDager = useMemo(
    () => filtrer(dager, filter),
    [dager, filter],
  )
  const grupper = useMemo(() => grupperEtterFase(filtrerteDager), [filtrerteDager])

  const antall: Record<Filter, number> = {
    aktive: dager.filter((d) => d.status === 'aktiv').length,
    utførte: dager.filter((d) => d.status === 'utført').length,
    skjulte: dager.filter((d) => d.status === 'skjult').length,
    alle: dager.length,
  }

  const valgtDag = useMemo(
    () => (valgtDagId == null ? null : dager.find((d) => d.id === valgtDagId) ?? null),
    [dager, valgtDagId],
  )

  const naboer = useMemo(() => {
    if (!valgtDag) return { forrige: null, neste: null }
    const sortert = [...dager].sort((a, b) => a.dato.localeCompare(b.dato))
    const i = sortert.findIndex((d) => d.id === valgtDag.id)
    return {
      forrige: i > 0 ? sortert[i - 1] : null,
      neste: i >= 0 && i < sortert.length - 1 ? sortert[i + 1] : null,
    }
  }, [dager, valgtDag])

  return (
    <div className="min-h-screen bg-sand-50">
      <main className="mx-auto max-w-2xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10">
        <Topptekst />

        {feil && (
          <div className="mb-6 rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
            {feil}
          </div>
        )}

        {laster ? (
          <p className="py-12 text-center text-sm text-slate-500">Laster…</p>
        ) : valgtDag ? (
          <DagDetalj
            dag={valgtDag}
            forrige={naboer.forrige}
            neste={naboer.neste}
            onTilbake={() => setValgtDagId(null)}
            onÅpneAnnen={(id) => setValgtDagId(id)}
            onEndret={last}
            onSlettet={() => {
              setValgtDagId(null)
              last()
            }}
          />
        ) : (
          <>
            {fane === 'hjem' && <Hjem dager={dager} />}
            {fane === 'plan' && (
              <PlanVisning
                grupper={grupper}
                antall={antall}
                filter={filter}
                onFilter={setFilter}
                onSettStatus={endreStatus}
                onSlett={fjernDag}
                onÅpne={(id) => setValgtDagId(id)}
              />
            )}
            {fane === 'hoteller' && <Hoteller dager={dager} />}
            {fane === 'fly' && <Fly />}
            {fane === 'pakkeliste' && <Pakkeliste />}
          </>
        )}
      </main>

      <FaneNav fane={fane} onBytt={setFane} />
    </div>
  )
}

function Topptekst() {
  return (
    <header className="mb-6">
      <div className="text-[11px] font-semibold tracking-[0.25em] text-coral-700 uppercase">
        Familieferie
      </div>
      <h1 className="font-display mt-0.5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        Thailand 2026
      </h1>
    </header>
  )
}

function PlanVisning({
  grupper,
  antall,
  filter,
  onFilter,
  onSettStatus,
  onSlett,
  onÅpne,
}: {
  grupper: { fase: Fase; dager: Dag[] }[]
  antall: Record<Filter, number>
  filter: Filter
  onFilter: (f: Filter) => void
  onSettStatus: (id: number, status: Status) => void
  onSlett: (id: number) => void
  onÅpne: (id: number) => void
}) {
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {(['aktive', 'utførte', 'skjulte', 'alle'] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => onFilter(f)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filter === f
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-stone-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            {capitalize(f)}
            <span
              className={`tabular-nums ${
                filter === f ? 'text-white/70' : 'text-slate-400'
              }`}
            >
              {antall[f]}
            </span>
          </button>
        ))}
      </div>

      {grupper.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 py-12 text-center text-sm text-slate-500">
          Ingen dager med dette filteret.
        </p>
      ) : (
        <div className="space-y-8">
          {grupper.map((gruppe) => (
            <section key={gruppe.fase.navn + gruppe.dager[0].id}>
              <h2 className="mb-3 flex items-center gap-3">
                <span
                  className={`h-px flex-1 ${faseSeparator(gruppe.fase.farge)}`}
                />
                <span className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                  {gruppe.fase.navn}
                </span>
                <span
                  className={`h-px flex-1 ${faseSeparator(gruppe.fase.farge)}`}
                />
              </h2>
              <div className="space-y-3">
                {gruppe.dager.map((dag) => (
                  <Day
                    key={dag.id}
                    dag={dag}
                    fase={gruppe.fase}
                    onSettStatus={(status) => onSettStatus(dag.id, status)}
                    onSlett={() => onSlett(dag.id)}
                    onÅpne={() => onÅpne(dag.id)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function FaneNav({ fane, onBytt }: { fane: Fane; onBytt: (f: Fane) => void }) {
  const faner: { id: Fane; tekst: string; ikon: React.ReactNode }[] = [
    { id: 'hjem', tekst: 'Hjem', ikon: <Home size={18} /> },
    { id: 'plan', tekst: 'Plan', ikon: <ListChecks size={18} /> },
    { id: 'hoteller', tekst: 'Hoteller', ikon: <Bed size={18} /> },
    { id: 'fly', tekst: 'Fly', ikon: <Plane size={18} /> },
    { id: 'pakkeliste', tekst: 'Pakke', ikon: <Backpack size={18} /> },
  ]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl">
        {faner.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onBytt(f.id)}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition ${
              fane === f.id
                ? 'text-amber-700'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {f.ikon}
            <span>{f.tekst}</span>
          </button>
        ))}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  )
}

function filtrer(dager: Dag[], f: Filter): Dag[] {
  if (f === 'alle') return dager
  if (f === 'aktive') return dager.filter((d) => d.status === 'aktiv')
  if (f === 'utførte') return dager.filter((d) => d.status === 'utført')
  return dager.filter((d) => d.status === 'skjult')
}

function grupperEtterFase(dager: Dag[]): { fase: Fase; dager: Dag[] }[] {
  const grupper: { fase: Fase; dager: Dag[] }[] = []
  for (const dag of dager) {
    const fase = fasenFor(dag.dato)
    const siste = grupper[grupper.length - 1]
    if (siste && siste.fase.navn === fase.navn) {
      siste.dager.push(dag)
    } else {
      grupper.push({ fase, dager: [dag] })
    }
  }
  return grupper
}

function faseSeparator(farge: Fase['farge']): string {
  return {
    reise: 'bg-slate-300',
    bangkok: 'bg-amber-400',
    kohtao: 'bg-teal-400',
  }[farge]
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default App
