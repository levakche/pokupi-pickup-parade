import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DraggableCategory } from "@/components/draggable-category";

function pointer(target: HTMLElement, type: string, x: number, y: number) {
  const event = new Event(type, { bubbles: true });
  Object.assign(event, { pointerId: 1, isPrimary: true, button: 0, clientX: x, clientY: y });
  fireEvent(target, event);
}

describe("zasebno povlačenje krugova", () => {
  it("pomiče samo odabrani krug, bez odabira kategorije pri povlačenju", () => {
    const select = vi.fn();
    render(<div>
      <DraggableCategory selected={false} onSelect={select}>Burgeri</DraggableCategory>
      <DraggableCategory selected={false} onSelect={select}>Pizza</DraggableCategory>
    </div>);
    const burger = screen.getByRole("button", { name: "Burgeri" });
    const pizza = screen.getByRole("button", { name: "Pizza" });
    burger.setPointerCapture = vi.fn();
    vi.spyOn(burger, "getBoundingClientRect").mockReturnValue({ left: 20, top: 20, right: 100, bottom: 100 } as DOMRect);
    vi.spyOn(burger.parentElement!, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, right: 360, bottom: 390 } as DOMRect);
    pointer(burger, "pointerdown", 40, 40);
    pointer(burger, "pointermove", 70, 80);
    expect(burger.style.transform).toBe("translate(30px, 40px)");
    expect(pizza.style.transform).toBe("translate(0px, 0px)");
    pointer(burger, "pointerup", 70, 80);
    fireEvent.click(burger, { detail: 1 });
    expect(burger.style.transform).toBe("translate(0px, 0px)");
    expect(pizza.style.transform).toBe("translate(0px, 0px)");
    expect(select).not.toHaveBeenCalled();
  });
  it.each(["pointercancel", "lostpointercapture"])("vraća krug i pri prekidu povlačenja: %s", (ending) => {
    const select = vi.fn();
    render(<div><DraggableCategory selected={false} onSelect={select}>Pizza</DraggableCategory></div>);
    const pizza = screen.getByRole("button", { name: "Pizza" });
    pizza.setPointerCapture = vi.fn();
    vi.spyOn(pizza, "getBoundingClientRect").mockReturnValue({ left: 20, top: 20, right: 100, bottom: 100 } as DOMRect);
    vi.spyOn(pizza.parentElement!, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, right: 360, bottom: 390 } as DOMRect);
    pointer(pizza, "pointerdown", 40, 40);
    pointer(pizza, "pointermove", 70, 80);
    expect(pizza.style.transform).toBe("translate(30px, 40px)");
    pointer(pizza, ending, 70, 80);
    expect(pizza.style.transform).toBe("translate(0px, 0px)");
    expect(select).not.toHaveBeenCalled();
  });
  it("običan dodir i tipkovnički klik biraju kategoriju", () => {
    const select = vi.fn();
    render(<DraggableCategory selected={false} onSelect={select}>Pekara</DraggableCategory>);
    fireEvent.click(screen.getByRole("button", { name: "Pekara" }), { detail: 0 });
    expect(select).toHaveBeenCalledOnce();
  });
});