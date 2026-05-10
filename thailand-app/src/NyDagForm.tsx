import { useState } from 'react'

type NyDagFormProps = {
  onLagre: (dag: { dato: string; sted: string; beskrivelse: string }) => void
  onAvbryt: () => void
}

function NyDagForm({ onLagre, onAvbryt }: NyDagFormProps) {
  const [dato, setDato] = useState('')
  const [sted, setSted] = useState('')
  const [beskrivelse, setBeskrivelse] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!dato || !sted) return
    onLagre({ dato, sted, beskrivelse })
    setDato('')
    setSted('')
    setBeskrivelse('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm"
    >
      <h2 className="mb-3 text-base font-semibold text-slate-900">Ny dag</h2>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs font-medium text-slate-700">
          Dato
        </span>
        <input
          type="text"
          value={dato}
          onChange={(e) => setDato(e.target.value)}
          placeholder="18. mars 2026"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        />
      </label>

      <label className="mb-3 block">
        <span className="mb-1 block text-xs font-medium text-slate-700">
          Sted / tittel
        </span>
        <input
          type="text"
          value={sted}
          onChange={(e) => setSted(e.target.value)}
          placeholder="Chiang Mai — fjelltur"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        />
      </label>

      <label className="mb-4 block">
        <span className="mb-1 block text-xs font-medium text-slate-700">
          Beskrivelse
        </span>
        <textarea
          value={beskrivelse}
          onChange={(e) => setBeskrivelse(e.target.value)}
          placeholder="Hva skal skje denne dagen?"
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        />
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Lagre
        </button>
        <button
          type="button"
          onClick={onAvbryt}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Avbryt
        </button>
      </div>
    </form>
  )
}

export default NyDagForm
