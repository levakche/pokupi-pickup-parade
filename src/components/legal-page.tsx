import { useRouter } from "@tanstack/react-router";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { ArrowLeft } from "lucide-react";
import { AuthLegalBanner } from "@/components/auth-legal-banner";

const content = {
  terms: {
    title: "Uvjeti korištenja",
    sections: [
      {
        title: "Pružatelj i područje primjene",
        text: "Pokupi vodi Fluent Media Studio, obrt za digitalne usluge, OIB: 35045493332, Zavrtnica 17, 10 000 Zagreb, Hrvatska. Vlasnik i odgovorna osoba je Vlatko Levak. Ovi uvjeti odnose se na korištenje Pokupija; zasebne usluge izrade web stranica, aplikacija, digitalnog marketinga i savjetovanja uređuju se pojedinačnim ponudama i ugovorima.",
      },
      {
        title: "Što omogućuje Pokupi",
        text: "Pokupi omogućuje pregled lokalnih restorana i jelovnika, odabir hrane i pripremu narudžbe za preuzimanje. Dostava je opcionalna kada je restoran nudi. Unesena adresa određuje grad ponude. Pregled aplikacije dostupan je i gostima.",
      },
      {
        title: "Probna verzija i naručivanje",
        text: "Trenutačna verzija sadrži probne restorane, jelovnike i cijene izražene u eurima. Stvarno plaćanje, isplate i fiskalizacija nisu aktivni. Probna potvrda narudžbe nije dokaz stvarne kupnje, naplate ili obveze restorana da pripremi obrok. Prije uključivanja stvarnih narudžbi bit će potrebno odrediti ugovornu stranu, cijenu i troškove, rokove preuzimanja, otkazivanje, povrate i prigovore.",
      },
      {
        title: "Korisnički račun",
        text: "Za registraciju se unose ime, e-adresa, lozinka i potvrda lozinke. Javna registracija dodjeljuje samo korisničku ulogu, bez odabira drugih uloga. Ako prijava zahtijeva potvrdu e-adrese, potrebno je slijediti poveznicu iz e-pošte. Dostupna je i Google prijava. Korisnik treba unijeti točne podatke, čuvati pristupne podatke i ne dijeliti račun s drugim osobama.",
      },
      {
        title: "Pravila korištenja",
        text: "Aplikaciju koristite zakonito i bez ugrožavanja drugih korisnika. Nije dopušten neovlašten pristup tuđim računima, lažno predstavljanje, ometanje rada ili zlouporaba aplikacije. Pristup administratorskim i restoranskim mogućnostima nije dio javne registracije.",
      },
      {
        title: "Sadržaj i dostupnost",
        text: "Za sadržaj platforme odgovoran je Fluent Media Studio, obrt za digitalne usluge. Nastojimo održavati podatke točnima i ažurnima, ali moguća su odstupanja i privremena nedostupnost. Posebno provjerite oznake probne ponude. Ova odredba ne isključuje odgovornost koja se prema važećem pravu ne smije isključiti niti ograničava obvezna prava potrošača.",
      },
      {
        title: "Mjerodavno pravo i sporovi",
        text: "Primjenjuje se pravo Republike Hrvatske. Za sporove je nadležan sud određen važećim propisima; odredba pružatelja o sudu u Zagrebu primjenjuje se samo kada nije protivna obveznim pravilima nadležnosti i zaštite potrošača.",
      },
      {
        title: "Kontakt i izmjene",
        text: "Adresa pružatelja je Zavrtnica 17, 10 000 Zagreb, Hrvatska. Za pitanja i prigovore koristite e-adresu navedenu u odjeljku Kontakt. Izmjene uvjeta objavljuju se na ovoj stranici, a prije stvarnog poslovanja tekst treba dopuniti i pravno provjeriti.",
      },
    ],
  },
  privacy: {
    title: "Pravila privatnosti",
    sections: [
      {
        title: "Tko je odgovoran za podatke",
        text: "Pružatelj Pokupija i voditelj obrade je Fluent Media Studio, obrt za digitalne usluge, OIB: 35045493332, Zavrtnica 17, 10 000 Zagreb, Hrvatska, a odgovorna osoba Vlatko Levak. Ova pravila opisuju obradu podataka u trenutačnoj verziji aplikacije. Za pitanja o osobnim podacima koristite e-adresu navedenu u odjeljku Kontakt.",
      },
      {
        title: "Podaci računa i svrha obrade",
        text: "Prilikom registracije dostavljate ime, e-adresu i lozinku. Ime i e-adresa spremaju se u bazu podataka koja koristi Supabase tehnologiju te služe za korisnički račun i prikaz profila. Lozinka se šalje usluzi prijave radi autentifikacije i ne prikazuje se u profilu. Potvrda e-adrese i obnova lozinke koriste e-poštu. Prijava pohranjuje sesiju u pregledniku. Aplikacija ograničava pristup privatnom profilu na pripadajući korisnički račun.",
      },
      {
        title: "Adresa i lokalna ponuda",
        text: "Unesena adresa koristi se za određivanje grada i prikaz lokalne ponude. Kod prijavljenih korisnika adresa se šalje Google Mapsu putem Lovableove usluge povezivanja radi potvrde lokacije. Za goste se grad čita iz unosa bez Google potvrde. Odabrana adresa i grad nalaze se u adresi stranice te ih može vidjeti osoba kojoj podijelite tu poveznicu.",
      },
      {
        title: "Primatelji i vanjske usluge",
        text: "Podaci korisničkog profila spremaju se u bazu podataka koja koristi Supabase tehnologiju. Lovable pruža hosting i upravlja infrastrukturom aplikacije. Ako odaberete Google prijavu, Google provodi autentifikaciju, a Pokupi prima podatke potrebne za korisnički račun. Google Maps prima adresu radi geokodiranja. Google Fonts učitava font izravno u pregledniku; Google pri tome prima IP adresu, traženu adresu resursa i zaglavlja zahtjeva, uključujući podatke o pregledniku i stranici s koje zahtjev dolazi. Detalji pružatelja opisani su u njihovim pravilima privatnosti i dokumentaciji.",
      },
      {
        title: "Pravne osnove i čuvanje",
        text: "Podaci računa služe pružanju zatražene usluge, a tehnički podaci radu i zaštiti aplikacije. Konačne pravne osnove za svaku svrhu, procjenu legitimnog interesa gdje se primjenjuje, rokove čuvanja računa i zapisnika, ugovorne primatelje te eventualne međunarodne prijenose i zaštitne mjere pružatelj mora potvrditi prije stvarnog poslovanja. Za te kategorije ovdje se ne navode neprovjereni rokovi ni jamstva.",
      },
      {
        title: "Vaša prava",
        text: "Prema primjenjivim pravilima zaštite osobnih podataka možete zatražiti pristup i ispravak podataka te, kada su ispunjeni uvjeti, brisanje, ograničenje obrade, prenosivost ili uložiti prigovor. Ako se obrada temelji na privoli, možete je povući bez utjecaja na zakonitost prethodne obrade. Možete se obratiti Agenciji za zaštitu osobnih podataka (AZOP). Zahtjeve pružatelju šaljite na e-adresu navedenu u odjeljku Kontakt ili na adresu pružatelja navedenu na početku.",
      },
      {
        title: "Izmjene pravila",
        text: "Promjene načina obrade i nove funkcije potrebno je odraziti u ovim pravilima prije njihove primjene. Ovaj tekst opisuje trenutačnu probnu verziju i zahtijeva dopunu nepotvrđenih podataka.",
      },
    ],
  },
  cookies: {
    title: "Pravila kolačića",
    sections: [
      {
        title: "Pružatelj i svrha",
        text: "Ova pravila odnose se na Pokupi, koji vodi Fluent Media Studio, obrt za digitalne usluge, OIB: 35045493332, Zavrtnica 17, 10 000 Zagreb, Hrvatska, s odgovornom osobom Vlatkom Levakom. Objašnjavaju kolačiće hostinga, pohranu sesije i statistiku posjeta. Za pitanja koristite e-adresu navedenu u odjeljku Kontakt.",
      },
      {
        title: "Kolačići i lokalna pohrana",
        text: "Kolačići su mali zapisi koje preglednik pohranjuje i šalje uz odgovarajuće zahtjeve. Lokalna pohrana preglednika druga je tehnologija: aplikacija je koristi za održavanje prijavljene sesije. To nije isto što i kolačić za oglašavanje ili prihvaćanje analitike.",
      },
      {
        title: "Sesija prijave",
        text: "Lovable Cloud prijava čuva podatke sesije u lokalnoj pohrani preglednika kako bi račun ostao prijavljen između otvaranja stranica. Odjava uklanja prijavljenu sesiju iz aplikacije. Rok važenja pristupnih podataka ovisi o postavkama usluge prijave; ovdje nije naveden neprovjeren rok.",
      },
      {
        title: "Upravljanje u pregledniku",
        text: "Pohranjene podatke stranice možete izbrisati ili ograničiti u postavkama preglednika. Time se možete odjaviti ili utjecati na rad prijave. Kolačić hostinga i lokalna pohrana sesije imaju različite svrhe; brisanje jedne vrste pohrane ne znači automatski brisanje korisničkog računa.",
      },
      {
        title: "Privola i izbor",
        text: "Klik na prijavu, nastavak kao gost ili pravnu poveznicu ne smatra se privolom za neobavezne kolačiće. Trenutačno nema zasebnog bannera koji prenosi izbor analitici. Signal Global Privacy Control utječe na bilježenje klikova kako je opisano u nastavku. Pravila o privoli razlikuju se prema zemlji; prije stvarnog poslovanja pružatelj treba provjeriti primjenjive obveze.",
      },
      {
        title: "Vanjske usluge i izmjene",
        text: "Google prijava i Google Maps koriste se samo za svoje opisane funkcije. Google Fonts učitava font iz preglednika; njegova API usluga ne postavlja ni bilježi kolačiće prema Googleovoj dokumentaciji. Više o podacima koje primaju te usluge navedeno je u pravilima privatnosti. Dodavanje novih tehnologija zahtijeva ažuriranje ovog popisa i procjenu potrebnih izbora korisnika.",
      },
    ],
  },
};

export function LegalPage({ kind }: { kind: keyof typeof content }) {
  const page = content[kind];
  const router = useRouter();
  const { t } = useCustomerPreferences();
  return (
    <div className="pokupi-auth flex min-h-svh flex-col bg-background text-foreground">
      <header className="mx-auto w-full max-w-3xl px-6 py-6">
        <button
          type="button"
          onClick={() => {
            if (router.history.canGoBack()) router.history.back();
            else void router.navigate({ to: "/", replace: true });
          }}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
        >
          <ArrowLeft className="size-4" />
          {t("Nazad")}
        </button>
      </header>
      <main className="mx-auto w-full max-w-3xl px-6 pb-12">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Pokupi</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{page.title}</h1>
        <aside className="my-7 rounded-2xl border border-border bg-secondary p-5 text-sm leading-6">
          <strong>Za trenutačnu probnu verziju Pokupija.</strong> Tekst je sastavljen iz podataka
          pružatelja i funkcija aplikacije. Prije stvarnog poslovanja treba potvrditi rokove
          čuvanja, pravne osnove i uvjete stvarnih narudžbi te provesti pravnu provjeru.
        </aside>
        <div className="space-y-8">
          {page.sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{section.text}</p>
            </section>
          ))}
        </div>
        <section className="mt-8">
          <h2 className="text-xl font-bold">Kontakt</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Za pitanja, prigovore i zahtjeve vezane uz osobne podatke pišite na{" "}
            <a
              href="mailto:info@fluentmedia.net"
              className="font-medium text-primary underline underline-offset-4"
            >
              info@fluentmedia.net
            </a>
            .
          </p>
        </section>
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
                Ime i e-adresa spremaju se u bazu podataka koja koristi Supabase tehnologiju;
                prijava čuva sesiju u pohrani preglednika. Lovable pruža hosting i upravlja
                infrastrukturom aplikacije. Pri odabiru Google prijave Google obrađuje prijavu, a
                aplikacija prima podatke za korisnički račun. Za potvrdu adrese prijavljenog
                korisnika unesena adresa šalje se Google Mapsu; odabrana adresa i grad prikazuju se
                u adresi stranice. Za prikaz fonta preglednik se povezuje s Google Fonts, koji prima
                mrežni zahtjev. Konačne rokove čuvanja i detalje obrade tih usluga vlasnik još treba
                potvrditi.
              </p>
              <p className="mt-3">
                Dokumentacija pružatelja:{" "}
                <a
                  href="https://developers.google.com/fonts/faq/privacy"
                  className="underline underline-offset-4"
                >
                  Google Fonts
                </a>
                ,{" "}
                <a
                  href="https://policies.google.com/privacy"
                  className="underline underline-offset-4"
                >
                  Googleova pravila privatnosti
                </a>{" "}
                i{" "}
                <a href="https://lovable.dev/privacy" className="underline underline-offset-4">
                  Lovableova pravila privatnosti
                </a>
                .
              </p>
            </section>
          </div>
        )}
      </main>
      <AuthLegalBanner />
    </div>
  );
}
