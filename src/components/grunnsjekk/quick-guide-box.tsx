import { ClipboardList, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const MAP_CHECKLIST = [
  "Søk opp en adresse eller bruk «Min posisjon» for å plassere markøren.",
  "Bytt mellom kartlagene øverst for å se om området ligger i markerte soner.",
  "Slå på «Tomtegrenser» og zoom inn for å se hvordan soner treffer tomten.",
  "Bruk «Flyfoto» og 3D-knappen til høyre for å vurdere terreng, elver og helning.",
];

interface QuickGuideBoxProps {
  isAerial?: boolean;
}

export function QuickGuideBox({ isAerial = false }: QuickGuideBoxProps) {
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [buttonPopping, setButtonPopping] = useState(false);
  const [boxOffset, setBoxOffset] = useState({ x: 0, y: 0 });
  const [isDraggingBox, setIsDraggingBox] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  const boxDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const popTimerRef = useRef<number | null>(null);
  const introTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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
    }, 110);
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
    if (!isDesktop) return;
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

  const boxTransform = isDesktop
    ? checklistOpen
      ? `translate3d(${boxOffset.x}px, ${boxOffset.y}px, 0) scale(1)`
      : "translate3d(16px, 0, 0) scale(0.95)"
    : checklistOpen
      ? "translate3d(-50%, -50%, 0) scale(1)"
      : "translate3d(-50%, -50%, 0) scale(0.95)";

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
          transform: buttonPopping ? "scale(1.26)" : "scale(1)",
          transition:
            "transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 600ms ease-in-out, border-color 600ms ease-in-out",
        }}
        className={cn(
          "absolute right-3 top-[120px] z-30 flex size-11 items-center justify-center rounded-full border shadow-lg backdrop-blur-xl outline-none focus:outline-none focus-visible:outline-none lg:top-[212px]",
          isAerial
            ? "border-white/80 bg-white/80 hover:bg-white/90"
            : "border-white/50 bg-white/45 hover:bg-white/65",
        )}
      >
        <ClipboardList className="size-5 text-primary" aria-hidden="true" />
      </button>

      <div
        onPointerDown={handleBoxPointerDown}
        onPointerMove={handleBoxPointerMove}
        onPointerUp={handleBoxPointerUp}
        onPointerCancel={handleBoxPointerUp}
        style={{
          transform: boxTransform,
          transition: isDraggingBox
            ? "background-color 600ms ease-in-out, border-color 600ms ease-in-out"
            : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease-out, background-color 600ms ease-in-out, border-color 600ms ease-in-out",
          willChange: "transform, opacity",
        }}
        className={cn(
          "absolute left-1/2 top-[382px] z-40 w-[calc(100%-3rem)] max-w-[285px] origin-center overflow-hidden rounded-2xl border p-5 shadow-xl backdrop-blur-xl select-none lg:left-auto lg:right-16 lg:top-[212px] lg:origin-top-right lg:cursor-grab active:lg:cursor-grabbing",
          isAerial
            ? "border-white/85 bg-white/85"
            : "border-white/60 bg-white/65",
          checklistOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="relative flex items-center justify-center border-b border-black/10 pb-3">
          <h2 className="font-display text-center text-base font-semibold text-foreground">
            Hurtigguide
          </h2>
          <button
            type="button"
            onClick={closeChecklistWithPop}
            aria-label="Lukk sjekkliste"
            title="Lukk sjekkliste"
            className="absolute right-0 flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-white/60 hover:text-foreground focus:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-3.5 space-y-3">
          {MAP_CHECKLIST.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-foreground/90">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                {idx + 1}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
