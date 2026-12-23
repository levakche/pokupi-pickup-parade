import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validateNewPassword } from "./password-rules";

export const changeAccountPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    current_password: z.string().min(1).max(1024),
    password: z.string().max(1024).refine((value) => validateNewPassword(value, value) === null, "Nova lozinka ne ispunjava uvjete."),
  }))
  .handler(async ({ context, data }) => {
    const { changeVerifiedPassword } = await import("./change-password.server");
    return changeVerifiedPassword(context.supabase, context.userId, data);
  });
