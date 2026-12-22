import { z } from "zod";

// Croatian OIB: 11 digits, the last one is an ISO 7064 MOD 11,10 check digit.
export function validOib(value: string): boolean {
  if (!/^\d{11}$/.test(value)) return false;
  let rest = 10;
  for (const digit of value.slice(0, 10)) {
    rest = (rest + Number(digit)) % 10 || 10;
    rest = (rest * 2) % 11;
  }
  return (11 - rest) % 10 === Number(value[10]);
}

export function cleanIban(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

// IBAN: country code, two check digits and an account part that together give remainder 1 modulo 97.
export function validIban(value: string): boolean {
  const iban = cleanIban(value);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  if (iban.startsWith("HR") && iban.length !== 21) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of digits) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}

export const partnershipSchema = z.object({
  ownerName: z.string().trim().min(3, "Unesi ime i prezime vlasnika.").max(100, "Ime i prezime je predugo."),
  email: z.string().trim().toLowerCase().max(255, "E-adresa je preduga.").pipe(z.email("Unesi ispravnu e-adresu.")),
  oib: z.string().trim().refine(validOib, "OIB mora imati 11 znamenki i biti ispravan."),
  restaurantName: z.string().trim().min(2, "Unesi naziv restorana.").max(100, "Naziv restorana je predug."),
  address: z.string().trim().min(5, "Unesi adresu sjedišta.").max(200, "Adresa je preduga."),
  iban: z.string().trim().max(42).refine(validIban, "IBAN nije ispravan.").transform(cleanIban),
  monthlyOrders: z.string().trim().regex(/^\d{1,7}$/, "Unesi cijeli broj narudžbi mjesečno.").transform(Number),
  // Hidden field a person leaves empty.
  website: z.string().max(200).optional(),
});
export type PartnershipInput = z.input<typeof partnershipSchema>;
