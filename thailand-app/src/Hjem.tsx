import { Bed, Calendar, CalendarClock, MapPin, Plane } from 'lucide-react'
import Huskeliste from './Huskeliste'
import type { Dag } from './types'
import {
  TUR_SLUTT,
  TUR_START,
  dagerTil,
  formaterDato,
  utledFly,
  utledHoteller,
  visningsdato,
} from './types'

type HjemProps = {
  dager: Dag[]
}

function Hjem({ dager }: HjemProps) {
  const dagerIgjen = dagerTil(TUR_START)
  const erUnderveis = dagerIgjen <= 0 && dagerTil(TUR_SLUTT) >= 0
  const erFerdig = dagerTil(TUR_SLUTT) < 0
  const aktiveDager = dager.filter((d) => d.status !== 'skjult')
  const hoteller = utledHoteller(dager)
  const fly = utledFly(dager)
  const nesteHendelse = finnNesteHendelse(dager)

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-coral-500 via-coral-600 to-rose-600 px-6 py-14 text-center shadow-lg sm:py-20">
        <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-amber-300/40 blur-3xl" />
        <div className="absolute -bottom-20 -left-12 h-72 w-72 rounded-full bg-rose-400/40 blur-3xl" />
        <div className="absolute top-6 right-8 text-3xl opacity-60">🌴</div>
        <div className="absolute bottom-8 left-8 text-2xl opacity-60">☀️</div>

        <div className="relative text-white">
          {erFerdig ? (
            <>
              <div className="text-[11px] font-semibold tracking-[0.3em] text-white/70 uppercase">
                Turen er over
              </div>
              <div className="mt-2 text-6xl">✨</div>
              <p className="mt-3 text-sm text-white/85">
                Håper det ble noe å huske
              </p>
            </>
          ) : erUnderveis ? (
            <>
              <div className="text-[11px] font-semibold tracking-[0.3em] text-white/70 uppercase">
                Du er på tur
              </div>
              <div className="font-display mt-3 text-7xl leading-none font-bold tabular-nums sm:text-8xl">
                {dagerTil(TUR_SLUTT)}
              </div>
              <p className="mt-3 text-sm text-white/85">
                dager igjen av turen
              </p>
            </>
          ) : (
            <>
              <div className="text-[11px] font-semibold tracking-[0.3em] text-white/70 uppercase">
                Nedtelling
              </div>
              <div className="font-display mt-3 text-7xl leading-none font-bold tabular-nums sm:text-9xl">
                {dagerIgjen}
              </div>
              <p className="font-display mt-3 text-xl text-white/95 italic sm:text-2xl">
                {dagerIgjen === 1 ? 'dag' : 'dager'} til Thailand
              </p>
              <p className="mt-2 text-xs tracking-wide text-white/75">
                Avreise {visningsdato(TUR_START)}
              </p>
            </>
          )}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <Statkort
          ikon={<Calendar size={18} />}
          tall={aktiveDager.length}
          tekst="dager"
        />
        <Statkort
          ikon={<Bed size={18} />}
          tall={hoteller.length}
          tekst="hoteller"
        />
        <Statkort
          ikon={<Plane size={18} />}
          tall={fly.length}
          tekst="fly"
        />
      </section>

      {nesteHendelse && (
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <CalendarClock size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold tracking-[0.2em] text-sky-700 uppercase">
                {nesteHendelse.label}
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                {nesteHendelse.tittel}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {nesteHendelse.tekst}
              </p>
            </div>
          </div>
        </section>
      )}

      <Huskeliste />

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-display mb-3 text-xl font-semibold text-slate-900">
          Reisens omriss
        </h2>
        <ol className="space-y-2.5">
          {hoteller.slice(0, 8).map((h) => (
            <li key={`${h.navn}-${h.fra}`} className="flex gap-3 text-sm">
              <span className="flex-none text-slate-400">
                <MapPin size={14} className="mt-0.5" />
              </span>
              <div className="flex-1">
                <div className="font-medium text-slate-800">{h.navn}</div>
                <div className="text-xs text-slate-500">
                  {visningsdato(h.fra, false)}
                  {h.fra !== h.til && ` – ${visningsdato(h.til, false)}`}
                  <span className="mx-1.5 text-slate-300">·</span>
                  {h.netter} {h.netter === 1 ? 'natt' : 'netter'}
                </div>
              </div>
            </li>
          ))}
          {hoteller.length > 8 && (
            <li className="pl-7 text-xs text-slate-400">
              + {hoteller.length - 8} flere
            </li>
          )}
        </ol>
      </section>
    </div>
  )
}

function finnNesteHendelse(
  dager: Dag[],
): { label: string; tittel: string; tekst: string } | null {
  const idag = new Date()
  idag.setHours(0, 0, 0, 0)
  const sortert = [...dager]
    .filter((d) => d.status !== 'skjult' && d.booket.trim() !== '')
    .sort((a, b) => a.dato.localeCompare(b.dato))
  const neste = sortert.find((d) => new Date(d.dato + 'T12:00:00') >= idag)
  if (!neste) return null
  const { ukedag, dag, måned } = formaterDato(neste.dato)
  const dager_til = dagerTil(neste.dato)
  const label =
    dager_til <= 0
      ? 'I dag'
      : dager_til === 1
        ? 'I morgen'
        : `Om ${dager_til} dager · ${ukedag} ${dag}. ${måned}`
  return {
    label,
    tittel: neste.sted,
    tekst: neste.booket,
  }
}

function Statkort({
  ikon,
  tall,
  tekst,
}: {
  ikon: React.ReactNode
  tall: number
  tekst: string
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 text-center shadow-sm">
      <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-700">
        {ikon}
      </div>
      <div className="text-2xl font-bold text-slate-900 tabular-nums">
        {tall}
      </div>
      <div className="text-xs text-slate-500">{tekst}</div>
    </div>
  )
}

export default Hjem
