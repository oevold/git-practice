export type Notat = {
  spørsmål: string
  svar: string
}

export type Status = 'aktiv' | 'skjult' | 'utført'

export type Dag = {
  id: number
  dato: string
  sted: string
  overnatting: string
  booket: string
  planer: string[]
  notater: Notat[]
  ønsker: string[]
  status: Status
}

export type Huskepunkt = {
  id: number
  tekst: string
  utført: boolean
  rekkefølge: number
}

export type Pakkepunkt = {
  id: number
  tekst: string
  kategori: string
  pakket: boolean
  rekkefølge: number
}

export type Hotell = {
  id: number
  navn: string
  romtype: string
  adresse: string
  beskrivelse: string
  bilde_url: string
  lenke: string
  notater: string
}

export type Flyreise = {
  id: number
  dato: string
  fly_nr: string
  selskap: string
  fra: string
  til: string
  avgang: string
  ankomst: string
  fly_type: string
  seter: string
  notater: string
}

export const PAKKE_KATEGORIER: string[] = [
  'Dokumenter',
  'Elektronikk',
  'Klær',
  'Toalettsaker',
  'Helse',
  'Til barna',
  'Annet',
]

export type Fase = {
  navn: string
  fra: string
  til: string
  farge: 'reise' | 'bangkok' | 'kohtao'
}

export const FASER: Fase[] = [
  { navn: 'Reise til Thailand', fra: '2026-07-09', til: '2026-07-09', farge: 'reise' },
  { navn: 'Bangkok – ankomst', fra: '2026-07-10', til: '2026-07-10', farge: 'bangkok' },
  { navn: 'Koh Tao', fra: '2026-07-11', til: '2026-07-29', farge: 'kohtao' },
  { navn: 'Bangkok – siste dager', fra: '2026-07-30', til: '2026-08-02', farge: 'bangkok' },
  { navn: 'Hjemreise via Milano', fra: '2026-08-03', til: '2026-08-31', farge: 'reise' },
]

export const TUR_START = '2026-07-09'
export const TUR_SLUTT = '2026-08-10'

export function fasenFor(dato: string): Fase {
  return FASER.find((f) => dato >= f.fra && dato <= f.til) ?? FASER[0]
}

export function formaterDato(iso: string): {
  ukedag: string
  dag: string
  måned: string
} {
  const d = new Date(iso + 'T12:00:00')
  const ukedag = new Intl.DateTimeFormat('nb-NO', { weekday: 'long' }).format(d)
  const dag = new Intl.DateTimeFormat('nb-NO', { day: 'numeric' }).format(d)
  const måned = new Intl.DateTimeFormat('nb-NO', { month: 'long' }).format(d)
  return { ukedag, dag, måned }
}

export function dagerTil(iso: string): number {
  const målDato = new Date(iso + 'T00:00:00')
  const idag = new Date()
  idag.setHours(0, 0, 0, 0)
  const diff = målDato.getTime() - idag.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function visningsdato(iso: string, medÅr = true): string {
  const d = new Date(iso + 'T12:00:00')
  return new Intl.DateTimeFormat('nb-NO', {
    day: 'numeric',
    month: 'long',
    year: medÅr ? 'numeric' : undefined,
  }).format(d)
}

// Utled unike hoteller med dato-perioder
export type HotellOpphold = {
  navn: string
  fra: string
  til: string
  netter: number
}

export function utledHoteller(dager: Dag[]): HotellOpphold[] {
  const aktive = dager.filter((d) => d.status !== 'skjult' && d.overnatting)
  const sortert = [...aktive].sort((a, b) => a.dato.localeCompare(b.dato))
  const opphold: HotellOpphold[] = []
  for (const dag of sortert) {
    const siste = opphold[opphold.length - 1]
    if (siste && siste.navn === dag.overnatting) {
      siste.til = dag.dato
      siste.netter += 1
    } else {
      opphold.push({ navn: dag.overnatting, fra: dag.dato, til: dag.dato, netter: 1 })
    }
  }
  return opphold
}

// Utled fly fra booket-feltet i dager (brukes for stat-tall på Hjem)
export type FlyOversikt = {
  dato: string
  beskrivelse: string
  sted: string
}

export function utledFly(dager: Dag[]): FlyOversikt[] {
  return dager
    .filter((d) => d.status !== 'skjult' && /\bfly\b/i.test(d.booket))
    .map((d) => ({
      dato: d.dato,
      beskrivelse: d.booket,
      sted: d.sted,
    }))
    .sort((a, b) => a.dato.localeCompare(b.dato))
}
