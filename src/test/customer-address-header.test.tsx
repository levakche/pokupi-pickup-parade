import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomerAddressHeader } from "@/components/customer-address-header";

afterEach(cleanup);

describe("Adresna traka prijavljenog korisnika", () => {
  it("nudi unos adrese i otvara unos tek na dodir", () => {
    const onOpenChange = vi.fn();
    render(<CustomerAddressHeader address="" open={false} onOpenChange={onOpenChange}><input aria-label="Ulica" /></CustomerAddressHeader>);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Unesi adresu" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("prikazuje potvrđenu adresu i omogućuje ponovno otvaranje", () => {
    const onOpenChange = vi.fn();
    render(<CustomerAddressHeader address="Ilica 13, Zagreb" open={false} onOpenChange={onOpenChange}><input aria-label="Ulica" /></CustomerAddressHeader>);
    fireEvent.click(screen.getByRole("button", { name: "Ilica 13, Zagreb" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});