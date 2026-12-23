import { useEffect, useRef, useState } from "react";

import { HAZARDS, type HazardId } from "@/lib/hazards";
import { cn } from "@/lib/utils";

const ITEM_SLOTS: Record<HazardId, number> = {
  kvikkleire: 128,
  flom: 96,
  radon: 106,
  steinsprang: 148,
  terreng: 114,
  kulturminner: 134,
  kulturminner_ra: 156,
  grunnforurensning: 156,
  veitrafikkstoy: 114,
  jernbanestoy: 114,
};

const TOTAL_ITEMS = HAZARDS.length;

function wrapIndex(value: number, length: number): number {
  return ((value % length) + length) % length;
}

function shortestSignedDelta(from: number, to: number, length: number): number {
  let diff = (to - from) % length;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
}

function getCircularOffsetPx(wheelPos: number, targetIndex: number): number {
  const safeWheelPos = Number.isFinite(wheelPos) ? wheelPos : 0;
  const wrapped = wrapIndex(safeWheelPos, TOTAL_ITEMS);
  const delta = shortestSignedDelta(wrapped, targetIndex, TOTAL_ITEMS);
  if (Math.abs(delta) < 0.0001) return 0;

  const dir = delta > 0 ? 1 : -1;
  let remaining = Math.abs(delta);
  let cursor = wrapped;
  let totalPx = 0;

  while (remaining > 0.0001) {
    const step = Math.min(1, remaining);
    const currentIdx = wrapIndex(Math.floor(cursor), TOTAL_ITEMS);
    const nextIdx = wrapIndex(currentIdx + dir, TOTAL_ITEMS);
    const currHazard = HAZARDS[currentIdx];
    const nextHazard = HAZARDS[nextIdx];
    const currSlot = (currHazard ? ITEM_SLOTS[currHazard.id] : undefined) ?? 120;
    const nextSlot = (nextHazard ? ITEM_SLOTS[nextHazard.id] : undefined) ?? 120;
    const stepDistance = (currSlot + nextSlot) / 2;

    totalPx += dir * step * stepDistance;
    cursor = wrapIndex(cursor + dir * step, TOTAL_ITEMS);
    remaining -= step;
  }

  return totalPx;
}

interface MobileLayerWheelProps {
  activeHazard: HazardId | null;
  shortLabels: Record<HazardId, string>;
  onSelectHazard: (id: HazardId) => void;
  isAerial?: boolean;
}

export function MobileLayerWheel({
  activeHazard,
  shortLabels,
  onSelectHazard,
  isAerial = false,
}: MobileLayerWheelProps) {
  const [wheelPos, setWheelPos] = useState(() => {
    const idx = HAZARDS.findIndex((h) => h.id === activeHazard);
    return idx >= 0 ? idx : 0;
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startPos: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (isDragging || !activeHazard) return;
    const targetIdx = HAZARDS.findIndex((h) => h.id === activeHazard);
    if (targetIdx < 0) return;

    setWheelPos((prev) => {
      const currentWrapped = wrapIndex(prev, TOTAL_ITEMS);
      const delta = shortestSignedDelta(currentWrapped, targetIdx, TOTAL_ITEMS);
      return Math.abs(delta) < 0.01 ? prev : Math.round(prev + delta);
    });
  }, [activeHazard, isDragging]);

  useEffect(() => {
    const nearestIdx = wrapIndex(Math.round(wheelPos), TOTAL_ITEMS);
    const hazard = HAZARDS[nearestIdx];
    if (hazard && isDragging && activeHazard !== hazard.id) {
      onSelectHazard(hazard.id);
    }
  }, [wheelPos, isDragging, activeHazard, onSelectHazard]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startPos: wheelPos,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 4) {
      drag.moved = true;
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
    setWheelPos(drag.startPos - dx / 128);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const wasMoved = drag.moved;
    dragRef.current = null;
    setIsDragging(false);

    if (wasMoved) {
      const snapped = Math.round(wheelPos);
      setWheelPos(snapped);
      const hazard = HAZARDS[wrapIndex(snapped, TOTAL_ITEMS)];
      if (hazard) onSelectHazard(hazard.id);
    }
  };

  const handleMobileSelect = (targetIndex: number) => {
    const currentWrapped = wrapIndex(wheelPos, TOTAL_ITEMS);
    const delta = shortestSignedDelta(currentWrapped, targetIndex, TOTAL_ITEMS);
    setWheelPos((prev) => Math.round(prev + delta));
    const hazard = HAZARDS[targetIndex];
    if (hazard) onSelectHazard(hazard.id);
  };

  return (
    <div className="absolute bottom-8 left-1/2 z-20 w-[calc(100%-3rem)] max-w-[380px] -translate-x-1/2 lg:hidden">
      <div
        className={cn(
          "h-12 overflow-hidden rounded-full border shadow-lg backdrop-blur-xl transition-colors duration-600 ease-in-out",
          isAerial
            ? "border-white/80 bg-white/80"
            : "border-white/50 bg-white/45",
        )}
      >
        <div
          role="group"
          aria-label="Velg kartlag"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%)",
          }}
          className="relative size-full touch-pan-y select-none overflow-hidden"
        >
          {HAZARDS.map((hazard, index) => {
            const delta = shortestSignedDelta(
              wrapIndex(wheelPos, TOTAL_ITEMS),
              index,
              TOTAL_ITEMS,
            );
            const x = getCircularOffsetPx(wheelPos, index);
            const isCentered = Math.abs(delta) < 0.35;

            return (
              <button
                key={hazard.id}
                type="button"
                onClick={() => handleMobileSelect(index)}
                style={{
                  transform: `translate3d(calc(-50% + ${x}px), -50%, 0) scale(${isCentered ? 1.05 : 0.94})`,
                  transition: isDragging
                    ? "transform 80ms ease-out, background-color 150ms, color 150ms"
                    : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms, color 150ms",
                }}
                className={cn(
                  "absolute top-1/2 left-1/2 shrink-0 rounded-full px-4 py-1 text-base font-semibold whitespace-nowrap",
                  isCentered
                    ? "z-10 bg-primary text-primary-foreground shadow-sm"
                    : isAerial
                      ? "text-foreground/90 hover:text-foreground"
                      : "text-foreground/80 hover:text-foreground",
                )}
              >
                {shortLabels[hazard.id] ?? hazard.title}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
