import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { describePasswordError } from "./password-rules";

export async function changeVerifiedPassword(caller: SupabaseClient, userId: string, input: { current_password: string; password: string }) {
  const { data, error } = await caller.auth.getUser();
  if (error || data.user?.id !== userId || !data.user.email) return { error: "Lozinku trenutno nije moguće spremiti. Pokušajte ponovno." };
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const verifier = createClient(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  // Password authentication must succeed before any update, regardless of hosted settings.
  const verified = await verifier.auth.signInWithPassword({ email: data.user.email, password: input.current_password });
  if (verified.error || verified.data.user?.id !== userId) return { error: "Trenutačna lozinka nije ispravna." };
  const changed = await verifier.auth.updateUser(input);
  return changed.error ? { error: describePasswordError(changed.error) } : { error: null };
}
