import { describe, expect, it } from "vitest";

import { describePasswordError, validateNewPassword } from "@/lib/password-rules";

describe("password rules", () => {
  it("rejects a password shorter than 8 characters", () => {
    expect(validateNewPassword("kratka1", "kratka1")).toBe(
      "Lozinka mora imati najmanje 8 znakova.",
    );
  });

  it("rejects a repeated password that differs", () => {
    expect(validateNewPassword("dovoljno-duga-1", "dovoljno-duga-2")).toBe(
      "Lozinke se ne podudaraju.",
    );
  });

  it("accepts a long matching password", () => {
    expect(validateNewPassword("dovoljno-duga-1", "dovoljno-duga-1")).toBeNull();
  });

  it("explains a password refused as known and easy to guess", () => {
    expect(
      describePasswordError({
        code: "weak_password",
        message: "Password is known to be weak and easy to guess, please choose a different one.",
      }),
    ).toContain("lako pogodivih");
  });
});
