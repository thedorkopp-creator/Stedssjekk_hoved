import { ClipboardList, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MAP_CHECKLIST = [
  "Søk opp en adresse eller bruk «Min posisjon» for å plassere markøren.",
  "Bytt mellom kartlagene øverst for å se om området ligger i markerte soner.",
  "Slå på «Tomtegrenser» og zoom inn for å se hvordan soner treffer tomten.",
  "Bruk «Flyfoto» og 3D-knappen til høyre for å vurdere terreng, elver og helning.",
];

export function QuickGuideBox() {
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [buttonPopping, setButtonPopping] = useState(false);
  const [boxOffset, setBoxOffset] = useState({ x: 0, y: 0 });
  const [isDraggingBox, setIsDraggingBox] = useState(false);

  const boxDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const popTimerRef = useRef<number | null>(null);
  const introTimerRef = useRef<number | null>(null);

  const closeChecklistWithPop = () => {
    if (introTimerRef.current) {
      window.clearTimeout(introTimerRef.current);
      introTimerRef.current = null;
    }
    setChecklistOpen(false);
    setBoxOffset({ x: 0, y: 0 });
    if (popTimerRef.current) {
      window.clearTimeout(popTimerRef.current);
    }
    popTimerRef.current = window.setTimeout(() => {
      setButtonPopping(true);
      popTimerRef.current = window.setTimeout(() => {
        setButtonPopping(false);
      }, 360);
    }, 240);
  };

  useEffect(() => {
    introTimerRef.current = window.setTimeout(() => {
      setChecklistOpen(true);
    }, 3000);

    return () => {
      if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
      if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    };
  }, []);

  const handleBoxPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth < 1024) return;
    if ((e.target as HTMLElement).closest("button")) return;
    boxDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: boxOffset.x,
      origY: boxOffset.y,
    };
    setIsDraggingBox(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleBoxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = boxDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    setBoxOffset({
      x: drag.origX + (e.clientX - drag.startX),
      y: drag.origY + (e.clientY - drag.startY),
    });
  };

  const handleBoxPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = boxDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    boxDragRef.current = null;
    setIsDraggingBox(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (checklistOpen) {
            closeChecklistWithPop();
          } else {
            setBoxOffset({ x: 0, y: 0 });
            setChecklistOpen(true);
          }
        }}
        aria-label="Vis eller skjul sjekkliste"
        title="Sjekkliste for kartet"
        style={{
          transform: buttonPopping ? "translateY(-50%) scale(1.26)" : "translateY(-50%) scale(1)",
          transition: "transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
        className="absolute left-3 top-1/2 z-30 flex size-11 items-center justify-center rounded-xl border border-border bg-card shadow-lg outline-none hover:bg-secondary focus:outline-none focus-visible:outline-none"
      >
        <ClipboardList className="size-5 text-primary" aria-hidden="true" />
      </button>

      <div
        onPointerDown={handleBoxPointerDown}
        onPointerMove={handleBoxPointerMove}
        onPointerUp={handleBoxPointerUp}
        onPointerCancel={handleBoxPointerUp}
        style={{
          transform: checklistOpen
            ? `translate3d(calc(4.25rem + ${boxOffset.x}px), calc(-50% + ${boxOffset.y}px), 0) scale(1)`
            : "translate3d(0.75rem, -50%, 0) scale(0.08)",
          transition: isDraggingBox
            ? "none"
            : "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease",
        }}
        className={`absolute left-0 top-1/2 z-30 w-[calc(100%-5.25rem)] max-w-[300px] origin-left select-none lg:cursor-grab active:lg:cursor-grabbing ${
          checklistOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="rounded-xl border border-border bg-card/95 p-3.5 shadow-xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-2 border-b border-border pb-2.5">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Hurtigguide
              </p>
              <h2 className="font-display text-sm font-semibold text-foreground">
                Slik sjekker du et område
              </h2>
            </div>
            <button
              type="button"
              onClick={closeChecklistWithPop}
              aria-label="Lukk sjekkliste"
              title="Lukk sjekkliste"
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-secondary hover:text-foreground focus:outline-none"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <ul className="mt-2.5 space-y-2">
            {MAP_CHECKLIST.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs leading-snug text-foreground/90">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                  {idx + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
