export const MIN_PASSWORD_LENGTH = 8;

export function passwordRequirements(password: string) {
  return [
    {
      id: "length",
      label: `Najmanje ${MIN_PASSWORD_LENGTH} znakova`,
      met: Array.from(password).length >= MIN_PASSWORD_LENGTH,
      error: `Lozinka mora imati najmanje ${MIN_PASSWORD_LENGTH} znakova.`,
    },
    {
      id: "uppercase",
      label: "Barem jedno veliko slovo",
      met: /\p{Lu}/u.test(password),
      error: "Lozinka mora imati barem jedno veliko slovo.",
    },
    {
      id: "lowercase",
      label: "Barem jedno malo slovo",
      met: /\p{Ll}/u.test(password),
      error: "Lozinka mora imati barem jedno malo slovo.",
    },
    {
      id: "special",
      label: "Barem jedan poseban znak",
      met: /[\p{P}\p{S}]/u.test(password),
      error: "Lozinka mora imati barem jedan poseban znak (npr. !, @ ili #).",
    },
  ];
}

/** Returns a Croatian message when the new password cannot be used, otherwise null. */
export function validateNewPassword(password: string, repeated: string): string | null {
  const unmet = passwordRequirements(password).find((rule) => !rule.met);
  if (unmet) return unmet.error;
  if (password !== repeated) {
    return "Lozinke se ne podudaraju.";
  }
  return null;
}

/** Turns a password-change failure from the sign-in service into a message for the user. */
export function describePasswordError(error: {
  code?: string | undefined;
  message: string;
}): string {
  if (error.code === "weak_password" || /weak|easy to guess|pwned/i.test(error.message)) {
    return "Ova lozinka ispunjava uvjete, ali je na popisu poznatih, procurjelih lozinki pa nije sigurna. Odaberite drugu, manje uobičajenu lozinku.";
  }
  if (error.code === "same_password") {
    return "Nova lozinka mora se razlikovati od dosadašnje.";
  }
  return "Lozinku trenutno nije moguće spremiti. Pokušajte ponovno.";
}
