type DayProps = {
  dato: string
  sted: string
  beskrivelse: string
}

function Day({ dato, sted, beskrivelse }: DayProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {dato}
      </div>
      <h2 className="mt-1 text-lg font-semibold text-slate-900">{sted}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        {beskrivelse}
      </p>
    </article>
  )
}

export default Day
