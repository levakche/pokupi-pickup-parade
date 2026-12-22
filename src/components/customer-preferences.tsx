import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useCustomerSession } from "@/hooks/use-customer-session";
import { readCustomerPreferences, saveCustomerPreferences } from "@/lib/customer-preferences.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const english: Record<string, string> = {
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
