import { useRef, useState, type ReactNode } from "react";

import { useCustomerPreferences } from "@/components/customer-preferences";

type Point = { x: number; y: number };

export function DraggableCategory({ children, selected, onSelect }: {
  children: ReactNode;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useCustomerPreferences();
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<{
    id: number; start: Point; offset: Point;
    min: Point; max: Point; moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  return (
    <button
      type="button"
      aria-pressed={selected}
      title={t("Povuci za pomicanje, dodirni za odabir")}
      className="discovery-category relative flex min-w-0 flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)`, zIndex: dragging ? 3 : 1 }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        const button = event.currentTarget;
        const parent = button.parentElement;
        if (!parent) return;
        const bounds = parent.getBoundingClientRect();
        const box = button.getBoundingClientRect();
        suppressClick.current = false;
        gesture.current = {
          id: event.pointerId, start: { x: event.clientX, y: event.clientY }, offset,
          min: { x: offset.x + bounds.left - box.left, y: offset.y + bounds.top - box.top },
          max: { x: offset.x + bounds.right - box.right, y: offset.y + bounds.bottom - box.bottom },
          moved: false,
        };
        button.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const current = gesture.current;
        if (!current || current.id !== event.pointerId) return;
        const dx = event.clientX - current.start.x;
        const dy = event.clientY - current.start.y;
        if (!current.moved && Math.hypot(dx, dy) < 6) return;
        current.moved = true;
        suppressClick.current = true;
        setDragging(true);
        setOffset({
          x: Math.max(current.min.x, Math.min(current.max.x, current.offset.x + dx)),
          y: Math.max(current.min.y, Math.min(current.max.y, current.offset.y + dy)),
        });
      }}
      onPointerUp={(event) => {
        const current = gesture.current;
        if (current && current.id === event.pointerId && !current.moved && event.pointerType === "touch") {
          suppressClick.current = true;
          onSelect();
        }
        gesture.current = null;
        setDragging(false);
      }}
      onPointerCancel={() => { gesture.current = null; suppressClick.current = true; setDragging(false); }}
      onLostPointerCapture={() => { gesture.current = null; setDragging(false); }}
      onClick={(event) => {
        if (suppressClick.current && event.detail !== 0) {
          event.preventDefault();
          return;
        }
        onSelect();
      }}
    >
      {children}
    </button>
  );
}