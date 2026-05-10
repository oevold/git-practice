from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import Column, text
from sqlalchemy.types import JSON
from sqlmodel import Field, Session, SQLModel, create_engine, select

from seed import (
    SEED_DAGER,
    SEED_FLY,
    SEED_HOTELLER,
    SEED_HUSKELISTE,
    SEED_PAKKELISTE,
)


# --- Datamodeller ---
class Dag(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    dato: str  # ISO: "2026-07-09"
    sted: str
    overnatting: str = ""
    booket: str = ""
    planer: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    notater: list[dict] = Field(default_factory=list, sa_column=Column(JSON))
    ønsker: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    status: str = "aktiv"  # aktiv | skjult | utført


class NyDag(SQLModel):
    dato: str
    sted: str
    overnatting: str = ""
    booket: str = ""
    planer: list[str] = []
    notater: list[dict] = []
    ønsker: list[str] = []
    status: str = "aktiv"


class OppdaterDag(SQLModel):
    dato: Optional[str] = None
    sted: Optional[str] = None
    overnatting: Optional[str] = None
    booket: Optional[str] = None
    planer: Optional[list[str]] = None
    notater: Optional[list[dict]] = None
    ønsker: Optional[list[str]] = None
    status: Optional[str] = None


class Huskepunkt(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    tekst: str
    utført: bool = False
    rekkefølge: int = 0


class NyttHuskepunkt(SQLModel):
    tekst: str


class OppdaterHuskepunkt(SQLModel):
    tekst: Optional[str] = None
    utført: Optional[bool] = None
    rekkefølge: Optional[int] = None


class Hotell(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    navn: str
    romtype: str = ""
    adresse: str = ""
    beskrivelse: str = ""
    bilde_url: str = ""
    lenke: str = ""
    notater: str = ""


class NyttHotell(SQLModel):
    navn: str
    romtype: str = ""
    adresse: str = ""
    beskrivelse: str = ""
    bilde_url: str = ""
    lenke: str = ""
    notater: str = ""


class OppdaterHotell(SQLModel):
    navn: Optional[str] = None
    romtype: Optional[str] = None
    adresse: Optional[str] = None
    beskrivelse: Optional[str] = None
    bilde_url: Optional[str] = None
    lenke: Optional[str] = None
    notater: Optional[str] = None


class Flyreise(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    dato: str
    fly_nr: str
    selskap: str = ""
    fra: str = ""
    til: str = ""
    avgang: str = ""
    ankomst: str = ""
    fly_type: str = ""
    seter: str = ""
    notater: str = ""


class NyFlyreise(SQLModel):
    dato: str
    fly_nr: str
    selskap: str = ""
    fra: str = ""
    til: str = ""
    avgang: str = ""
    ankomst: str = ""
    fly_type: str = ""
    seter: str = ""
    notater: str = ""


class OppdaterFlyreise(SQLModel):
    dato: Optional[str] = None
    fly_nr: Optional[str] = None
    selskap: Optional[str] = None
    fra: Optional[str] = None
    til: Optional[str] = None
    avgang: Optional[str] = None
    ankomst: Optional[str] = None
    fly_type: Optional[str] = None
    seter: Optional[str] = None
    notater: Optional[str] = None


class Pakkepunkt(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    tekst: str
    kategori: str = "Annet"
    pakket: bool = False
    rekkefølge: int = 0


class NyttPakkepunkt(SQLModel):
    tekst: str
    kategori: str = "Annet"


class OppdaterPakkepunkt(SQLModel):
    tekst: Optional[str] = None
    kategori: Optional[str] = None
    pakket: Optional[bool] = None
    rekkefølge: Optional[int] = None


# --- Database ---
DATABASE_URL = "sqlite:///dager.db"
engine = create_engine(DATABASE_URL, echo=False)


# --- App ---
app = FastAPI(title="Thailand 2026 backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def kjør_migrasjoner():
    """Legg til nye kolonner på eksisterende tabeller."""
    with engine.begin() as conn:
        for sql in [
            "ALTER TABLE dag ADD COLUMN ønsker JSON DEFAULT '[]'",
        ]:
            try:
                conn.execute(text(sql))
            except Exception:
                pass  # kolonne finnes allerede


@app.on_event("startup")
def opprett_og_seed():
    SQLModel.metadata.create_all(engine)
    kjør_migrasjoner()
    with Session(engine) as session:
        if not session.exec(select(Dag)).first():
            for d in SEED_DAGER:
                session.add(Dag(**d))
        if not session.exec(select(Huskepunkt)).first():
            for i, t in enumerate(SEED_HUSKELISTE):
                session.add(Huskepunkt(tekst=t, rekkefølge=i))
        if not session.exec(select(Pakkepunkt)).first():
            for i, (kategori, tekst) in enumerate(SEED_PAKKELISTE):
                session.add(Pakkepunkt(tekst=tekst, kategori=kategori, rekkefølge=i))
        if not session.exec(select(Hotell)).first():
            for h in SEED_HOTELLER:
                session.add(Hotell(**h))
        if not session.exec(select(Flyreise)).first():
            for f in SEED_FLY:
                session.add(Flyreise(**f))
        session.commit()


# --- Dager ---
@app.get("/dager", response_model=list[Dag])
def hent_alle_dager():
    with Session(engine) as session:
        return session.exec(select(Dag).order_by(Dag.dato)).all()


@app.post("/dager", response_model=Dag, status_code=201)
def lag_dag(ny: NyDag):
    with Session(engine) as session:
        dag = Dag(**ny.model_dump())
        session.add(dag)
        session.commit()
        session.refresh(dag)
        return dag


@app.patch("/dager/{dag_id}", response_model=Dag)
def oppdater_dag(dag_id: int, endringer: OppdaterDag):
    with Session(engine) as session:
        dag = session.get(Dag, dag_id)
        if not dag:
            raise HTTPException(status_code=404, detail="Dag ikke funnet")
        for key, value in endringer.model_dump(exclude_unset=True).items():
            setattr(dag, key, value)
        session.add(dag)
        session.commit()
        session.refresh(dag)
        return dag


@app.delete("/dager/{dag_id}", status_code=204)
def slett_dag(dag_id: int):
    with Session(engine) as session:
        dag = session.get(Dag, dag_id)
        if not dag:
            raise HTTPException(status_code=404, detail="Dag ikke funnet")
        session.delete(dag)
        session.commit()


# --- Huskeliste ---
@app.get("/huskeliste", response_model=list[Huskepunkt])
def hent_huskeliste():
    with Session(engine) as session:
        return session.exec(
            select(Huskepunkt).order_by(Huskepunkt.utført, Huskepunkt.rekkefølge, Huskepunkt.id)
        ).all()


@app.post("/huskeliste", response_model=Huskepunkt, status_code=201)
def lag_huskepunkt(ny: NyttHuskepunkt):
    with Session(engine) as session:
        antall = len(session.exec(select(Huskepunkt)).all())
        punkt = Huskepunkt(tekst=ny.tekst, rekkefølge=antall)
        session.add(punkt)
        session.commit()
        session.refresh(punkt)
        return punkt


@app.patch("/huskeliste/{punkt_id}", response_model=Huskepunkt)
def oppdater_huskepunkt(punkt_id: int, endringer: OppdaterHuskepunkt):
    with Session(engine) as session:
        punkt = session.get(Huskepunkt, punkt_id)
        if not punkt:
            raise HTTPException(status_code=404, detail="Punkt ikke funnet")
        for key, value in endringer.model_dump(exclude_unset=True).items():
            setattr(punkt, key, value)
        session.add(punkt)
        session.commit()
        session.refresh(punkt)
        return punkt


@app.delete("/huskeliste/{punkt_id}", status_code=204)
def slett_huskepunkt(punkt_id: int):
    with Session(engine) as session:
        punkt = session.get(Huskepunkt, punkt_id)
        if not punkt:
            raise HTTPException(status_code=404, detail="Punkt ikke funnet")
        session.delete(punkt)
        session.commit()


# --- Pakkeliste ---
@app.get("/pakkeliste", response_model=list[Pakkepunkt])
def hent_pakkeliste():
    with Session(engine) as session:
        return session.exec(
            select(Pakkepunkt).order_by(Pakkepunkt.kategori, Pakkepunkt.pakket, Pakkepunkt.rekkefølge, Pakkepunkt.id)
        ).all()


@app.post("/pakkeliste", response_model=Pakkepunkt, status_code=201)
def lag_pakkepunkt(ny: NyttPakkepunkt):
    with Session(engine) as session:
        antall = len(session.exec(select(Pakkepunkt)).all())
        punkt = Pakkepunkt(tekst=ny.tekst, kategori=ny.kategori, rekkefølge=antall)
        session.add(punkt)
        session.commit()
        session.refresh(punkt)
        return punkt


@app.patch("/pakkeliste/{punkt_id}", response_model=Pakkepunkt)
def oppdater_pakkepunkt(punkt_id: int, endringer: OppdaterPakkepunkt):
    with Session(engine) as session:
        punkt = session.get(Pakkepunkt, punkt_id)
        if not punkt:
            raise HTTPException(status_code=404, detail="Punkt ikke funnet")
        for key, value in endringer.model_dump(exclude_unset=True).items():
            setattr(punkt, key, value)
        session.add(punkt)
        session.commit()
        session.refresh(punkt)
        return punkt


@app.delete("/pakkeliste/{punkt_id}", status_code=204)
def slett_pakkepunkt(punkt_id: int):
    with Session(engine) as session:
        punkt = session.get(Pakkepunkt, punkt_id)
        if not punkt:
            raise HTTPException(status_code=404, detail="Punkt ikke funnet")
        session.delete(punkt)
        session.commit()


# --- Hoteller ---
@app.get("/hoteller", response_model=list[Hotell])
def hent_hoteller():
    with Session(engine) as session:
        return session.exec(select(Hotell).order_by(Hotell.id)).all()


@app.post("/hoteller", response_model=Hotell, status_code=201)
def lag_hotell(ny: NyttHotell):
    with Session(engine) as session:
        h = Hotell(**ny.model_dump())
        session.add(h)
        session.commit()
        session.refresh(h)
        return h


@app.patch("/hoteller/{hotell_id}", response_model=Hotell)
def oppdater_hotell(hotell_id: int, endringer: OppdaterHotell):
    with Session(engine) as session:
        h = session.get(Hotell, hotell_id)
        if not h:
            raise HTTPException(status_code=404, detail="Hotell ikke funnet")
        for key, value in endringer.model_dump(exclude_unset=True).items():
            setattr(h, key, value)
        session.add(h)
        session.commit()
        session.refresh(h)
        return h


@app.delete("/hoteller/{hotell_id}", status_code=204)
def slett_hotell(hotell_id: int):
    with Session(engine) as session:
        h = session.get(Hotell, hotell_id)
        if not h:
            raise HTTPException(status_code=404, detail="Hotell ikke funnet")
        session.delete(h)
        session.commit()


# --- Fly ---
@app.get("/fly", response_model=list[Flyreise])
def hent_fly():
    with Session(engine) as session:
        return session.exec(select(Flyreise).order_by(Flyreise.dato)).all()


@app.post("/fly", response_model=Flyreise, status_code=201)
def lag_flyreise(ny: NyFlyreise):
    with Session(engine) as session:
        f = Flyreise(**ny.model_dump())
        session.add(f)
        session.commit()
        session.refresh(f)
        return f


@app.patch("/fly/{fly_id}", response_model=Flyreise)
def oppdater_flyreise(fly_id: int, endringer: OppdaterFlyreise):
    with Session(engine) as session:
        f = session.get(Flyreise, fly_id)
        if not f:
            raise HTTPException(status_code=404, detail="Flyreise ikke funnet")
        for key, value in endringer.model_dump(exclude_unset=True).items():
            setattr(f, key, value)
        session.add(f)
        session.commit()
        session.refresh(f)
        return f


@app.delete("/fly/{fly_id}", status_code=204)
def slett_flyreise(fly_id: int):
    with Session(engine) as session:
        f = session.get(Flyreise, fly_id)
        if not f:
            raise HTTPException(status_code=404, detail="Flyreise ikke funnet")
        session.delete(f)
        session.commit()
