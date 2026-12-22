import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AuthLegalBanner } from "@/components/auth-legal-banner";

const content = {
  impressum: {
    title: "Impressum",
    sections: [
      {
        title: "Podaci o tvrtki",
        text: "Fluent Media Studio, Zavrtnica 17, 10 000 Zagreb, Hrvatska. Ova stranica sadrži podatke o poslovnom subjektu koje je dostavio vlasnik.",
      },
      {
        title: "Vlasnik i odgovorna osoba",
        text: "Vlasnik i direktor tvrtke je Vlatko Levak, koji je ovlašten za zastupanje tvrtke u svim poslovnim i pravnim poslovima.",
      },
      {
        title: "Djelatnost",
        text: "Fluent Media Studio pruža usluge izrade web stranica, web aplikacija, digitalnog marketinga i pripadajućih konzultantskih usluga za poslovne klijente.",
      },
      {
        title: "Registarski podaci",
        text: "Prema podacima koje je dostavio vlasnik, tvrtka je upisana u sudski registar Trgovačkog suda u Zagrebu. Puni pravni naziv, pravni oblik, OIB i matične i registarske brojeve potrebno je dopuniti prije konačne objave.",
      },
      {
        title: "Kontakt",
        text: "Vlasnik je naveo kontakt obrazac kao način kontakta. Kontakt obrazac na Pokupiju još nije dostupan; ova informacija čeka dopunu dostupnim načinom kontakta.",
      },
      {
        title: "Odgovornost za sadržaj",
        text: "Za sadržaj ove web stranice odgovorna je tvrtka Fluent Media Studio. Trudimo se da svi podaci budu točni i ažurni, ali ne preuzimamo odgovornost za eventualne pogreške ili propuste.",
      },
      {
        title: "Rješavanje sporova",
        text: "U slučaju spora primjenjuje se pravo Republike Hrvatske, a nadležan je sud u Zagrebu, uz poštovanje obveznih propisa i prava potrošača.",
      },
      {
        title: "Poslovanje s tvrtkama",
        text: "Naše usluge primarno su namijenjene poslovnim subjektima (B2B), a sekundarno privatnim korisnicima (B2C). Ugovorni odnosi uređuju se pojedinačnim ponudama i ugovorima.",
      },
    ],
  },
  terms: {
    title: "Uvjeti korištenja",
    sections: [
      {
        title: "O Pokupiju",
        text: "Pokupi je platforma za pregled lokalne ponude, naručivanje hrane i preuzimanje u restoranu. Dostava je opcionalna kada je restoran nudi.",
      },
      {
        title: "Korisnički račun",
        text: "Registracija korisničkog računa ne omogućuje odabir administratorske ili restoranske uloge. E-adresa se potvrđuje prije prijave. Lozinku čuvajte privatno.",
      },
      {
        title: "Probna ponuda",
        text: "Trenutna verzija prikazuje probne restorane, jelovnike i cijene. Stvarno plaćanje i fiskalizacija nisu aktivni. Probna potvrda narudžbe nije dokaz stvarne kupnje.",
      },
      {
        title: "Što još treba definirati",
        text: "Prije stvarnog poslovanja potrebno je navesti pravni naziv pružatelja, kontakt, uvjete naručivanja, otkazivanja, povrata i prigovora.",
      },
    ],
  },
  privacy: {
    title: "Pravila privatnosti",
    sections: [
      {
        title: "Podaci korisničkog računa",
        text: "Pri registraciji unose se ime, e-adresa i lozinka. Ime se sprema u korisnički profil, a aplikacija omogućuje korisniku čitanje vlastitog profila.",
      },
      {
        title: "Adresa za lokalnu ponudu",
        text: "Adresa unesena na početnoj koristi se za određivanje grada ponude. Za prijavljene korisnike potvrda adrese koristi Google Maps. Gosti dobivaju ponudu prema gradu koji sami upišu.",
      },
      {
        title: "Konačne informacije o obradi",
        text: "Vlasnik još treba potvrditi identitet i kontakt voditelja obrade, pravne osnove, rokove čuvanja, primatelje podataka i način ostvarivanja korisničkih prava. Ovaj nacrt ne utvrđuje te informacije.",
      },
    ],
  },
  cookies: {
    title: "Pravila kolačića",
    sections: [
      {
        title: "Prijava i pohrana u pregledniku",
        text: "Prijava koristi pohranu sesije u pregledniku kako bi račun ostao prijavljen. Ta pohrana nije isto što i prihvaćanje analitičkih ili oglašivačkih kolačića.",
      },
      {
        title: "Izbor korisnika",
        text: "Klik na prijavu ili nastavak korištenja na ovoj stranici ne služi kao pristanak na neobavezne kolačiće.",
      },
      {
        title: "Popis tehnologija",
        text: "Prije konačne objave potrebno je pregledati tehnologije na objavljenoj stranici i dopuniti njihove nazive, svrhe, trajanja i mogućnosti upravljanja. Konačni popis još nije potvrđen.",
      },
    ],
  },
};

export function LegalPage({ kind }: { kind: keyof typeof content }) {
  const page = content[kind];
  return (
    <div className="pokupi-auth flex min-h-svh flex-col bg-background text-foreground">
      <header className="mx-auto w-full max-w-3xl px-6 py-6">
        <Link
          to="/auth"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
        >
          <ArrowLeft className="size-4" />
          Povratak na prijavu
        </Link>
      </header>
      <main className="mx-auto w-full max-w-3xl px-6 pb-12">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Pokupi</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{page.title}</h1>
        <aside className="my-7 rounded-2xl border border-border bg-secondary p-5 text-sm leading-6">
          {kind === "impressum" ? (
            <>
              <strong>Podaci dostavljeni od vlasnika — čeka dopunu.</strong> Registarski i kontaktni
              podaci još nisu potpuni. Impressum ne zamjenjuje uvjete korištenja ni pravila
              privatnosti i kolačića.
            </>
          ) : (
            <>
              <strong>Nacrt — čeka potvrdu vlasnika.</strong> Ova stranica daje početne informacije
              o aplikaciji i nije konačni pravni dokument.
            </>
          )}
        </aside>
        <div className="space-y-8">
          {page.sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{section.text}</p>
            </section>
          ))}
        </div>
        {(kind === "privacy" || kind === "cookies") && (
          <div className="mt-8 space-y-8 text-sm leading-7 text-muted-foreground">
            <section>
              <h2 className="text-xl font-bold text-foreground">Statistika posjeta</h2>
              <p className="mt-3">
                Lovableova analitika ne koristi kolačiće, ništa ne sprema na uređaj posjetitelja, ne
                čuva IP adrese i ne identificira posjetitelje. Lovable prikuplja ove podatke za nas.{" "}
                <a href="https://lovable.dev/privacy" className="underline underline-offset-4">
                  Lovableova pravila privatnosti
                </a>{" "}
                objašnjavaju kako ih obrađuje.
              </p>
              <p className="mt-3">
                Bilježe se posjećene stranice, izvori dolaska, država, preglednik, operativni sustav
                i vrsta uređaja, trajanje posjeta, brzina učitavanja i pogreške te klikovi na gumbe
                i poveznice. Detaljni podaci čuvaju se 90 dana, a dnevni sažeci godinu dana.
              </p>
              <p className="mt-3">
                Klikove i druge radnje bilježimo za svakog posjetitelja, osim ako preglednik šalje
                signal Global Privacy Control. Osnovnu statistiku posjeta brojimo za svakog
                posjetitelja: posjećene stranice, vrijeme na stranici, brzinu učitavanja i pogreške.
                To ne koristi kolačiće i ne identificira vas.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-foreground">Nužni kolačić hostinga</h2>
              <p className="mt-3">
                Naš pružatelj hostinga postavlja jedan strogo nužan kolačić. On osigurava da svaka
                stranica koju učitate dolazi iz iste verzije stranice. Ne sadrži informacije o vama
                i istječe unutar 7 dana.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-foreground">Ostale usluge</h2>
              <p className="mt-3">
                Lovable Cloud obrađuje podatke korisničkog računa i pohranjuje ime i e-adresu;
                prijava čuva sesiju u pohrani preglednika. Pri odabiru Google prijave Google
                obrađuje prijavu, a aplikacija prima podatke za korisnički račun. Za potvrdu adrese
                prijavljenog korisnika unesena adresa šalje se Google Mapsu; odabrana adresa i grad
                prikazuju se u adresi stranice. Za prikaz fonta preglednik se povezuje s Google
                Fonts, koji prima mrežni zahtjev. Konačne rokove čuvanja i detalje obrade tih usluga
                vlasnik još treba potvrditi.
              </p>
            </section>
          </div>
        )}
      </main>
      <AuthLegalBanner />
    </div>
  );
}
