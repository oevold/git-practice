import type {
  Dag,
  Flyreise,
  Hotell,
  Huskepunkt,
  Pakkepunkt,
  Status,
} from './types'

const API = 'http://localhost:8000'

async function håndter<T>(svar: Response): Promise<T> {
  if (!svar.ok) throw new Error(`HTTP ${svar.status}`)
  if (svar.status === 204) return undefined as T
  return svar.json()
}

export async function hentDager(): Promise<Dag[]> {
  return håndter(await fetch(`${API}/dager`))
}

export async function settDagStatus(id: number, status: Status): Promise<Dag> {
  return håndter(
    await fetch(`${API}/dager/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }),
  )
}

export async function oppdaterDag(
  id: number,
  endringer: Partial<Omit<Dag, 'id'>>,
): Promise<Dag> {
  return håndter(
    await fetch(`${API}/dager/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(endringer),
    }),
  )
}

export async function slettDag(id: number): Promise<void> {
  return håndter(await fetch(`${API}/dager/${id}`, { method: 'DELETE' }))
}

export async function hentHuskeliste(): Promise<Huskepunkt[]> {
  return håndter(await fetch(`${API}/huskeliste`))
}

export async function lagHuskepunkt(tekst: string): Promise<Huskepunkt> {
  return håndter(
    await fetch(`${API}/huskeliste`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tekst }),
    }),
  )
}

export async function settHuskepunktUtført(
  id: number,
  utført: boolean,
): Promise<Huskepunkt> {
  return håndter(
    await fetch(`${API}/huskeliste/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ utført }),
    }),
  )
}

export async function slettHuskepunkt(id: number): Promise<void> {
  return håndter(await fetch(`${API}/huskeliste/${id}`, { method: 'DELETE' }))
}

export async function hentPakkeliste(): Promise<Pakkepunkt[]> {
  return håndter(await fetch(`${API}/pakkeliste`))
}

export async function lagPakkepunkt(
  tekst: string,
  kategori: string,
): Promise<Pakkepunkt> {
  return håndter(
    await fetch(`${API}/pakkeliste`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tekst, kategori }),
    }),
  )
}

export async function oppdaterPakkepunkt(
  id: number,
  endringer: Partial<Pick<Pakkepunkt, 'tekst' | 'kategori' | 'pakket'>>,
): Promise<Pakkepunkt> {
  return håndter(
    await fetch(`${API}/pakkeliste/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(endringer),
    }),
  )
}

export async function slettPakkepunkt(id: number): Promise<void> {
  return håndter(await fetch(`${API}/pakkeliste/${id}`, { method: 'DELETE' }))
}

export async function hentHoteller(): Promise<Hotell[]> {
  return håndter(await fetch(`${API}/hoteller`))
}

export async function oppdaterHotell(
  id: number,
  endringer: Partial<Omit<Hotell, 'id'>>,
): Promise<Hotell> {
  return håndter(
    await fetch(`${API}/hoteller/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(endringer),
    }),
  )
}

export async function hentFly(): Promise<Flyreise[]> {
  return håndter(await fetch(`${API}/fly`))
}

export async function oppdaterFlyreise(
  id: number,
  endringer: Partial<Omit<Flyreise, 'id'>>,
): Promise<Flyreise> {
  return håndter(
    await fetch(`${API}/fly/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(endringer),
    }),
  )
}
