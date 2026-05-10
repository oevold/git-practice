import { useEffect, useState } from 'react'
import { Bed, ExternalLink, ImageOff, MapPin } from 'lucide-react'
import { hentHoteller, oppdaterHotell } from './api'
import type { Dag, Hotell } from './types'
import { utledHoteller, visningsdato } from './types'
import { InlineEdit, InlineTextarea } from './Inline'

type HotellerProps = {
  dager: Dag[]
}

function Hoteller({ dager }: HotellerProps) {
  const [hoteller, setHoteller] = useState<Hotell[]>([])
  const [feil, setFeil] = useState<string | null>(null)
  const opphold = utledHoteller(dager)

  async function last() {
    try {
      setFeil(null)
      setHoteller(await hentHoteller())
    } catch {
      setFeil('Klarte ikke laste hoteller.')
    }
  }

  useEffect(() => {
    last()
  }, [])

  async function lagre(id: number, endringer: Partial<Omit<Hotell, 'id'>>) {
    try {
      await oppdaterHotell(id, endringer)
      last()
    } catch {
      setFeil('Klarte ikke lagre endring.')
    }
  }

  function oppholdFor(navn: string) {
    return opphold.find((o) => o.navn === navn)
  }

  const totalNetter = opphold.reduce((s, o) => s + o.netter, 0)

  return (
    <div>
      <header className="mb-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
          Hoteller
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {hoteller.length} ulike steder
          <span className="mx-2 text-stone-300">·</span>
          {totalNetter} netter totalt
        </p>
      </header>

      {feil && (
        <div className="mb-4 rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {feil}
        </div>
      )}

      <ul className="space-y-5">
        {hoteller.map((h, i) => (
          <HotellKort
            key={h.id}
            hotell={h}
            opphold={oppholdFor(h.navn)}
            nummer={i + 1}
            onLagre={(end) => lagre(h.id, end)}
          />
        ))}
      </ul>
    </div>
  )
}

function HotellKort({
  hotell,
  opphold,
  nummer,
  onLagre,
}: {
  hotell: Hotell
  opphold?: { fra: string; til: string; netter: number }
  nummer: number
  onLagre: (e: Partial<Omit<Hotell, 'id'>>) => void
}) {
  const [bildeFeil, setBildeFeil] = useState(false)

  return (
    <li className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
      <div className="relative aspect-[16/9] w-full bg-gradient-to-br from-coral-100 via-sand-100 to-jade-100">
        {hotell.bilde_url && !bildeFeil ? (
          <img
            src={hotell.bilde_url}
            alt={hotell.navn}
            onError={() => setBildeFeil(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-coral-700/60">
            <ImageOff size={32} />
          </div>
        )}
        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-slate-700 uppercase backdrop-blur">
          #{nummer}
        </div>
        {opphold && (
          <div className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <Bed size={12} />
            {opphold.netter} {opphold.netter === 1 ? 'natt' : 'netter'}
          </div>
        )}
      </div>

      <div className="space-y-3 p-5">
        <div>
          <InlineEdit
            verdi={hotell.navn}
            onLagre={(v) => onLagre({ navn: v })}
            klasse="font-display text-xl font-semibold leading-tight text-slate-900"
            plassholder="Hotellnavn"
          />
          <InlineEdit
            verdi={hotell.romtype}
            onLagre={(v) => onLagre({ romtype: v })}
            klasse="mt-1 text-sm text-coral-700"
            plassholder="Romtype …"
          />
        </div>

        {opphold && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>{visningsdato(opphold.fra, false)}</span>
            {opphold.fra !== opphold.til && (
              <>
                <span className="text-stone-300">→</span>
                <span>{visningsdato(opphold.til, false)}</span>
              </>
            )}
          </div>
        )}

        <Felt etikett="Adresse" ikon={<MapPin size={12} />}>
          <InlineEdit
            verdi={hotell.adresse}
            onLagre={(v) => onLagre({ adresse: v })}
            klasse="text-sm text-slate-700"
            plassholder="Adresse …"
          />
        </Felt>

        <Felt etikett="Beskrivelse">
          <InlineTextarea
            verdi={hotell.beskrivelse}
            onLagre={(v) => onLagre({ beskrivelse: v })}
            plassholder="Beskrivelse, anbefalinger, hva er spesielt …"
            rows={2}
          />
        </Felt>

        <Felt etikett="Notater">
          <InlineTextarea
            verdi={hotell.notater}
            onLagre={(v) => onLagre({ notater: v })}
            plassholder="Praktiske notater (bekreftelseskode, kontaktperson …)"
            rows={1}
          />
        </Felt>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Felt etikett="Bilde-URL">
            <InlineEdit
              verdi={hotell.bilde_url}
              onLagre={(v) => {
                setBildeFeil(false)
                onLagre({ bilde_url: v })
              }}
              klasse="text-xs text-slate-700"
              plassholder="https://…"
              type="url"
            />
          </Felt>
          <Felt etikett="Lenke">
            <div className="flex items-center gap-2">
              <InlineEdit
                verdi={hotell.lenke}
                onLagre={(v) => onLagre({ lenke: v })}
                klasse="text-xs text-slate-700"
                plassholder="https://…"
                type="url"
              />
              {hotell.lenke && (
                <a
                  href={hotell.lenke}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Åpne lenke"
                  className="flex h-7 w-7 flex-none items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-coral-700"
                >
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </Felt>
        </div>
      </div>
    </li>
  )
}

function Felt({
  etikett,
  ikon,
  children,
}: {
  etikett: string
  ikon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
        {ikon}
        {etikett}
      </div>
      {children}
    </div>
  )
}

export default Hoteller
