import Day from './Day'

const dager = [
  {
    dato: '15. mars 2026',
    sted: 'Bangkok — ankomst',
    beskrivelse:
      'Lander på Suvarnabhumi rundt kl 17. Taxi til hotellet i Sukhumvit. Tidlig kveld, finn en gatekjøkkenrett og legg dere tidlig.',
  },
  {
    dato: '16. mars 2026',
    sted: 'Bangkok — templer',
    beskrivelse:
      'Wat Pho og Wat Arun på formiddagen. Lunsj ved elven. Ettermiddag i Chinatown.',
  },
  {
    dato: '17. mars 2026',
    sted: 'Chiang Mai',
    beskrivelse:
      'Fly fra DMK til CNX om morgenen. Innsjekk i gamlebyen. Kveldsmarked på Sunday Walking Street.',
  },
]

function App() {
  return (
    <main className="mx-auto min-h-screen max-w-md bg-slate-50 px-4 py-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Thailand 2026
        </h1>
        <p className="mt-1 text-sm text-slate-600">Reiseplan</p>
      </header>

      <section className="space-y-3">
        {dager.map((dag) => (
          <Day
            key={dag.dato}
            dato={dag.dato}
            sted={dag.sted}
            beskrivelse={dag.beskrivelse}
          />
        ))}
      </section>
    </main>
  )
}

export default App
