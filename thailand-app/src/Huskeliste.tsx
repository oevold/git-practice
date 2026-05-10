import { useEffect, useRef, useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import {
  hentHuskeliste,
  lagHuskepunkt,
  settHuskepunktUtført,
  slettHuskepunkt,
} from './api'
import type { Huskepunkt } from './types'

function Huskeliste() {
  const [punkter, setPunkter] = useState<Huskepunkt[]>([])
  const [nyTekst, setNyTekst] = useState('')
  const [laster, setLaster] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

  async function last() {
    setPunkter(await hentHuskeliste())
    setLaster(false)
  }

  useEffect(() => {
    last()
  }, [])

  async function leggTil(e: React.FormEvent) {
    e.preventDefault()
    const tekst = nyTekst.trim()
    if (!tekst) return
    await lagHuskepunkt(tekst)
    setNyTekst('')
    inputRef.current?.focus()
    last()
  }

  async function veksleUtført(p: Huskepunkt) {
    await settHuskepunktUtført(p.id, !p.utført)
    last()
  }

  async function slett(p: Huskepunkt) {
    await slettHuskepunkt(p.id)
    last()
  }

  const aktive = punkter.filter((p) => !p.utført)
  const ferdig = punkter.filter((p) => p.utført)

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Huskeliste</h2>
        <span className="text-xs text-slate-500">
          {aktive.length} igjen
          {ferdig.length > 0 && ` · ${ferdig.length} ferdig`}
        </span>
      </div>

      {laster ? (
        <p className="text-sm text-slate-500">Laster…</p>
      ) : (
        <ul className="space-y-1">
          {aktive.map((p) => (
            <li key={p.id} className="group flex items-center gap-2.5 py-1">
              <button
                type="button"
                onClick={() => veksleUtført(p)}
                aria-label="Marker som ferdig"
                className="flex h-5 w-5 flex-none items-center justify-center rounded-md border-2 border-stone-300 hover:border-emerald-500 hover:bg-emerald-50"
              />
              <span className="flex-1 text-sm text-slate-800">{p.tekst}</span>
              <button
                type="button"
                onClick={() => slett(p)}
                aria-label="Slett"
                className="flex h-5 w-5 flex-none items-center justify-center rounded text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
              >
                <X size={14} />
              </button>
            </li>
          ))}

          {ferdig.length > 0 && (
            <li className="pt-3">
              <details>
                <summary className="cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-600">
                  {ferdig.length} ferdig
                </summary>
                <ul className="mt-2 space-y-1">
                  {ferdig.map((p) => (
                    <li
                      key={p.id}
                      className="group flex items-center gap-2.5 py-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => veksleUtført(p)}
                        aria-label="Marker som ikke ferdig"
                        className="flex h-5 w-5 flex-none items-center justify-center rounded-md border-2 border-emerald-500 bg-emerald-500 text-white"
                      >
                        <Check size={12} strokeWidth={3} />
                      </button>
                      <span className="flex-1 text-sm text-slate-400 line-through">
                        {p.tekst}
                      </span>
                      <button
                        type="button"
                        onClick={() => slett(p)}
                        aria-label="Slett"
                        className="flex h-5 w-5 flex-none items-center justify-center rounded text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          )}
        </ul>
      )}

      <form onSubmit={leggTil} className="mt-4 flex gap-2 border-t border-stone-100 pt-4">
        <input
          ref={inputRef}
          type="text"
          value={nyTekst}
          onChange={(e) => setNyTekst(e.target.value)}
          placeholder="Legg til nytt punkt…"
          className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!nyTekst.trim()}
          aria-label="Legg til"
          className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus size={16} />
        </button>
      </form>
    </section>
  )
}

export default Huskeliste
