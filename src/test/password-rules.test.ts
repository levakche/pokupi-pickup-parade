import { describe, expect, it } from "vitest";

import { describePasswordError, validateNewPassword } from "@/lib/password-rules";

describe("password rules", () => {
  it("rejects a password shorter than 8 characters", () => {
    expect(validateNewPassword("kratka1", "kratka1")).toBe(
      "Lozinka mora imati najmanje 8 znakova.",
    );
  });

  it("rejects a repeated password that differs", () => {
    expect(validateNewPassword("Dovoljno-duga-1", "Dovoljno-duga-2")).toBe(
      "Lozinke se ne podudaraju.",
    );
  });

  it("accepts a long matching password", () => {
    expect(validateNewPassword("Dovoljno-duga-1", "Dovoljno-duga-1")).toBeNull();
  });

  it("requires an uppercase letter", () => {
    expect(validateNewPassword("abcdefgh!", "abcdefgh!")).toBe(
      "Lozinka mora imati barem jedno veliko slovo.",
    );
  });
  it("requires a lowercase letter", () => {
    expect(validateNewPassword("ABCDEFGH!", "ABCDEFGH!")).toBe(
      "Lozinka mora imati barem jedno malo slovo.",
    );
  });
  it("requires a special character, not a number or whitespace", () => {
    expect(validateNewPassword("Abcdefg1", "Abcdefg1")).toContain("poseban znak");
    expect(validateNewPassword("Abcdefg ", "Abcdefg ")).toContain("poseban znak");
  });
  it("accepts exactly 8 characters with every required type and no number", () => {
    expect(validateNewPassword("Abcdefg!", "Abcdefg!")).toBeNull();
  });
  it("accepts Croatian uppercase and lowercase letters", () => {
    expect(validateNewPassword("Čćšđžabc!", "Čćšđžabc!")).toBeNull();
  });

  it("explains a password refused as known and easy to guess", () => {
    expect(
      describePasswordError({
        code: "weak_password",
        message: "Password is known to be weak and easy to guess, please choose a different one.",
      }),
    ).toContain("procurjelih lozinki");
  });
});
