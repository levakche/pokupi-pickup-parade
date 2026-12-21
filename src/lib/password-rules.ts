export const MIN_PASSWORD_LENGTH = 8;

/** Returns a Croatian message when the new password cannot be used, otherwise null. */
export function validateNewPassword(password: string, repeated: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Lozinka mora imati najmanje ${MIN_PASSWORD_LENGTH} znakova.`;
  }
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
    return "Ova je lozinka na popisu poznatih, lako pogodivih lozinki. Odaberite drugu, dulju lozinku.";
  }
  if (error.code === "same_password") {
    return "Nova lozinka mora se razlikovati od dosadašnje.";
  }
  return "Lozinku trenutno nije moguće spremiti. Pokušajte ponovno.";
}
