import { useEffect, useState } from 'react'
import { ArrowRight, Plane } from 'lucide-react'
import { hentFly, oppdaterFlyreise } from './api'
import type { Flyreise } from './types'
import { visningsdato } from './types'
import { InlineEdit, InlineTextarea } from './Inline'

const SELSKAP_AKSENT: Record<string, string> = {
  'Hainan Airlines': 'from-rose-200 via-rose-100 to-amber-100',
  'Thai AirAsia': 'from-red-200 via-coral-100 to-amber-100',
  'Thai Airways': 'from-violet-200 via-fuchsia-100 to-amber-100',
  Norwegian: 'from-sky-200 via-blue-100 to-cyan-100',
}

function Fly() {
  const [fly, setFly] = useState<Flyreise[]>([])
  const [feil, setFeil] = useState<string | null>(null)

  async function last() {
    try {
      setFeil(null)
      setFly(await hentFly())
    } catch {
      setFeil('Klarte ikke laste fly.')
    }
  }

  useEffect(() => {
    last()
  }, [])

  async function lagre(id: number, endringer: Partial<Omit<Flyreise, 'id'>>) {
    try {
      await oppdaterFlyreise(id, endringer)
      last()
    } catch {
      setFeil('Klarte ikke lagre.')
    }
  }

  return (
    <div>
      <header className="mb-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
          Fly
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {fly.length} flyreiser totalt
        </p>
      </header>

      {feil && (
        <div className="mb-4 rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {feil}
        </div>
      )}

      <ul className="space-y-4">
        {fly.map((f) => (
          <FlyKort key={f.id} fly={f} onLagre={(end) => lagre(f.id, end)} />
        ))}
      </ul>
    </div>
  )
}

function FlyKort({
  fly,
  onLagre,
}: {
  fly: Flyreise
  onLagre: (e: Partial<Omit<Flyreise, 'id'>>) => void
}) {
  const aksent = SELSKAP_AKSENT[fly.selskap] ?? 'from-slate-100 via-slate-50 to-stone-50'

  return (
    <li className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
      <div
        className={`relative bg-gradient-to-r px-5 py-4 ${aksent}`}
      >
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-semibold tracking-[0.2em] text-slate-700/80 uppercase">
            {visningsdato(fly.dato)}
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700 backdrop-blur">
            <Plane size={10} />
            {fly.fly_nr}
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="font-display text-2xl font-bold text-slate-900">
            {fly.fra || '—'}
          </span>
          <ArrowRight size={18} className="text-slate-500" />
          <span className="font-display text-2xl font-bold text-slate-900">
            {fly.til || '—'}
          </span>
        </div>
        <div className="mt-1 text-sm font-medium text-slate-700">
          {fly.selskap}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3 p-5 sm:grid-cols-4">
        <Felt etikett="Avgang">
          <InlineEdit
            verdi={fly.avgang}
            onLagre={(v) => onLagre({ avgang: v })}
            klasse="text-sm font-medium text-slate-800"
            plassholder="–"
          />
        </Felt>
        <Felt etikett="Ankomst">
          <InlineEdit
            verdi={fly.ankomst}
            onLagre={(v) => onLagre({ ankomst: v })}
            klasse="text-sm font-medium text-slate-800"
            plassholder="–"
          />
        </Felt>
        <Felt etikett="Flytype">
          <InlineEdit
            verdi={fly.fly_type}
            onLagre={(v) => onLagre({ fly_type: v })}
            klasse="text-sm font-medium text-slate-800"
            plassholder="—"
          />
        </Felt>
        <Felt etikett="Seter">
          <InlineEdit
            verdi={fly.seter}
            onLagre={(v) => onLagre({ seter: v })}
            klasse="text-sm font-medium text-slate-800"
            plassholder="—"
          />
        </Felt>

        <div className="col-span-2 sm:col-span-4">
          <Felt etikett="Notater">
            <InlineTextarea
              verdi={fly.notater}
              onLagre={(v) => onLagre({ notater: v })}
              plassholder="Notater (terminal, transfer, måltid …)"
              rows={1}
            />
          </Felt>
        </div>

        <div className="col-span-2 grid grid-cols-2 gap-3 sm:col-span-4">
          <Felt etikett="Selskap">
            <InlineEdit
              verdi={fly.selskap}
              onLagre={(v) => onLagre({ selskap: v })}
              klasse="text-sm text-slate-700"
              plassholder="Selskap"
            />
          </Felt>
          <Felt etikett="Flynummer">
            <InlineEdit
              verdi={fly.fly_nr}
              onLagre={(v) => onLagre({ fly_nr: v })}
              klasse="text-sm text-slate-700"
              plassholder="HU770"
            />
          </Felt>
        </div>
      </div>
    </li>
  )
}

function Felt({
  etikett,
  children,
}: {
  etikett: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-0.5 text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
        {etikett}
      </div>
      {children}
    </div>
  )
}

export default Fly
