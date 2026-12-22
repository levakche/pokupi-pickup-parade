import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useCustomerSession } from "@/hooks/use-customer-session";
import { readCustomerPreferences, saveCustomerPreferences } from "@/lib/customer-preferences.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const english: Record<string, string> = {
  "Navigacija kupca": "Customer navigation",
  "Natrag na početnu": "Back to home",
  "Ponuda za": "Food in",
  "Unesi adresu +": "Enter address +",
  "Učitavam spremljenu adresu…": "Loading saved address…",
  "Spremljenu adresu nije moguće učitati. Pokušaj ponovno na početnoj.": "Unable to load your saved address. Try again on the home page.",
  "Pretraži": "Search",
  "Preuzimanje": "Pickup",
  "Otvoreno sada": "Open now",
  "Poredaj restorane": "Sort restaurants",
  "Po nazivu": "By name",
  "Najniža cijena": "Lowest price",
  "Što ima u tvojoj blizini?": "What’s near you?",
  "Unesi adresu da prikažemo ponudu za tvoj grad.": "Enter your address to see food in your city.",
  "Nema rezultata za ovaj odabir": "No results for this selection",
  "Pokušaj s drugom kategorijom ili ukloni filtre. Probna ponuda dostupna je samo za Zagreb.": "Try another category or remove filters. Demo food listings are only available in Zagreb.",
  "Restorani za tebe": "Restaurants for you",
  "u tvojoj blizini": "near you",
  "Probna ponuda · primjeri restorana i cijena": "Demo listings · sample restaurants and prices",
  "Za preuzimanje": "Available for pickup",
  "Trenutno zatvoreno": "Currently closed",
  "Iz jelovnika": "From the menu",
  "Odaberi jelo i otvori jelovnik restorana.": "Choose a dish to open the restaurant menu.",
  "Još nešto fino?": "Fancy something else?",
  "Pogledaj sve kategorije u svom gradu.": "Explore all food categories in your city.",
  "Burgeri": "Burgers",
  "Azijska": "Asian",
  "Zdravo": "Healthy",
  "Pekara": "Bakery",
  "Kava": "Coffee",
  "Napolitanska pizza": "Neapolitan pizza",
  "Smash burgeri": "Smash burgers",
  "Azijska kuhinja": "Asian cuisine",
  "Zdravo i svježe": "Healthy and fresh",
  "Pekara i kava": "Bakery and coffee",
  "Krumpirići s ružmarinom": "Rosemary fries",
  "Teriyaki rezanci": "Teriyaki noodles",
  "Proljetni rolniči": "Spring rolls",
  "Mediteranska zdjelica": "Mediterranean bowl",
  "Krem juha od bundeve": "Creamy pumpkin soup",
  "Kroasan s maslacem": "Butter croissant",
  "Cimet rolnica": "Cinnamon roll",
  "Bowl s piletinom": "Chicken bowl",
  "Vegetarijanski bowl": "Vegetarian bowl",
  "Natrag na povijest": "Back to history",
  "Narudžba": "Order",
  "Dostavljeno": "Delivered",
  "Preuzeto": "Picked up",
  "Tvoja narudžba": "Your order",
  "Stavke": "Items",
  "Ukupno plaćeno": "Total paid",
  "Detalji dostave": "Delivery details",
  "Od · restoran": "From · restaurant",
  "Do · adresa dostave": "To · delivery address",
  "Otvori jelovnik restorana": "Open restaurant menu",
  "Probni prikaz · primjeri narudžbi, plaćanja i adresa": "Demo view · sample orders, payments and addresses",
  "Priprema se": "Preparing",
  "Primljeno": "Received",
  "Spremno": "Ready",
  "Kod za preuzimanje": "Pickup code",
  "Ukupno": "Total",
  "Preuzimanje: danas u 18:30": "Pickup: today at 18:30",
  "Prošle narudžbe": "Past orders",
  "Detalji narudžbe": "Order details",
  "Prikaži detalje": "View details",
  "Pronađi novi restoran": "Find a new restaurant",
  "Naknada za dostavu": "Delivery fee",
  "Naknada za uslugu": "Service fee",
  "Kartica (probni primjer)": "Card (demo example)",
  "Gotovina u restoranu (probni primjer)": "Cash at restaurant (demo example)",
  "12. prosinca 2026. · 12:40": "12 December 2026 · 12:40",
  "10. prosinca 2026. · 18:30": "10 December 2026 · 18:30",
  "Profil": "Profile", "Račun": "Account", "Početna": "Home", "Otkrij": "Discover", "Narudžbe": "Orders",
  "Pomoć": "Help", "Pomoć i podrška": "Help and support", "Povijest narudžbi": "Order history", "Prikaži": "View",
  "Moja adresa": "My address", "Privatnost": "Privacy", "Postavke aplikacije": "App settings",
  "Promijeni lozinku": "Change password", "Telefonski broj": "Phone number", "Podaci za račun": "Invoice information",
  "Upravljanje privatnošću": "Manage privacy", "Izbriši moj račun i podatke": "Delete my account and data", "Odjava": "Log out",
  "Natrag na profil": "Back to profile", "Natrag na račun": "Back to account", "Jezik": "Language", "Izgled": "Appearance",
  "Bijeli": "White", "Crni": "Black", "Spremam postavke…": "Saving settings…", "Zelena boja ostaje ista u oba izgleda.": "Green stays the same in both appearances.",
  "U tijeku": "In progress", "Povijest": "History", "Aktivna narudžba": "Active order", "Prikup u restoranu": "Pickup at restaurant",
  "Prijava": "Sign in", "Bok": "Hello", "Korisnik": "Customer", "Što ti se danas jede?": "What are you craving today?",
  "Nešto baš za tebe": "Something just for you", "Dobar obrok. Bez čekanja.": "Great food. No waiting.",
  "Naruči unaprijed i pokupi kad ti odgovara.": "Order ahead and pick up when it suits you.", "Sva hrana": "All food",
};
const PreferencesContext = createContext({ language: "hr", appearance: "light", t: (text: string) => text });
export const useCustomerPreferences = () => useContext(PreferencesContext);

export function CustomerPreferencesProvider({ children }: { children: ReactNode }) {
  const signedIn = useCustomerSession();
  const read = useServerFn(readCustomerPreferences);
  const { data } = useQuery({ queryKey: ["customer-preferences"], queryFn: () => read(), enabled: signedIn, retry: false, staleTime: Infinity });
  const language = signedIn ? data?.app_language ?? "hr" : "hr";
  const appearance = signedIn ? data?.app_appearance ?? "light" : "light";
  useEffect(() => {
    document.documentElement.classList.toggle("customer-dark", appearance === "dark");
    document.documentElement.lang = language;
    return () => { document.documentElement.classList.remove("customer-dark"); document.documentElement.lang = "hr"; };
  }, [appearance, language]);
  return <PreferencesContext.Provider value={{ language, appearance, t: (text) => language === "en" ? english[text] ?? text : text }}>{children}</PreferencesContext.Provider>;
}

export function CustomerSettings() {
  const { language, appearance, t } = useCustomerPreferences();
  const queryClient = useQueryClient();
  const persist = useServerFn(saveCustomerPreferences);
  const read = useServerFn(readCustomerPreferences);
  const settings = useQuery({ queryKey: ["customer-preferences"], queryFn: () => read(), retry: false, staleTime: Infinity });
  const save = useMutation({ mutationFn: persist, onSuccess: (data) => queryClient.setQueryData(["customer-preferences"], data) });
  function change(app_language: "hr" | "en", app_appearance: "light" | "dark") { save.mutate({ data: { app_language, app_appearance } }); }
  if (settings.isPending) return <p role="status">Učitavam postavke…</p>;
  if (settings.error) return <p role="alert">Postavke nije moguće učitati.</p>;
  return <div className="space-y-7">
    <div className="space-y-3"><label id="language-label" className="text-sm font-semibold">{t("Jezik")}</label><Select value={language} disabled={save.isPending} onValueChange={(value) => change(value === "en" ? "en" : "hr", appearance === "dark" ? "dark" : "light")}><SelectTrigger aria-labelledby="language-label" className="min-h-12 rounded-2xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="hr">Hrvatski</SelectItem><SelectItem value="en">English</SelectItem></SelectContent></Select></div>
    <div className="space-y-3"><label id="appearance-label" className="text-sm font-semibold">{t("Izgled")}</label><Select value={appearance} disabled={save.isPending} onValueChange={(value) => change(language === "en" ? "en" : "hr", value === "dark" ? "dark" : "light")}><SelectTrigger aria-labelledby="appearance-label" className="min-h-12 rounded-2xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="light">{t("Bijeli")}</SelectItem><SelectItem value="dark">{t("Crni")}</SelectItem></SelectContent></Select><p className="text-sm text-muted-foreground">{t("Zelena boja ostaje ista u oba izgleda.")}</p></div>
    {save.isPending && <p role="status" className="text-sm">{t("Spremam postavke…")}</p>}{save.error && <p role="alert" className="text-sm text-destructive">{save.error.message}</p>}
  </div>;
}
