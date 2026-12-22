import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AuthLegalBanner } from "@/components/auth-legal-banner";

const content = {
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
          <strong>Nacrt — čeka potvrdu vlasnika.</strong> Ova stranica daje početne informacije o
          aplikaciji i nije konačni pravni dokument.
        </aside>
        <div className="space-y-8">
          {page.sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{section.text}</p>
            </section>
          ))}
        </div>
      </main>
      <AuthLegalBanner />
    </div>
  );
}
