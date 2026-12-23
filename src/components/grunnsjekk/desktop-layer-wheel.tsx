import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import { HAZARDS, type HazardId } from "@/lib/hazards";
import { cn } from "@/lib/utils";

const ITEM_SLOTS: Record<HazardId, number> = {
  kvikkleire: 124,
  flom: 92,
  radon: 102,
  steinsprang: 142,
  terreng: 110,
  kulturminner: 128,
  kulturminner_ra: 148,
  grunnforurensning: 148,
  veitrafikkstoy: 110,
  jernbanestoy: 110,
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

interface DesktopLayerWheelProps {
  activeHazard: HazardId | null;
  shortLabels: Record<HazardId, string>;
  onSelectHazard: (id: HazardId) => void;
  isAerial?: boolean;
}

export function DesktopLayerWheel({
  activeHazard,
  shortLabels,
  onSelectHazard,
  isAerial = false,
}: DesktopLayerWheelProps) {
  const [wheelPos, setWheelPos] = useState(() => {
    const idx = HAZARDS.findIndex((h) => h.id === activeHazard);
    return idx >= 0 ? idx : 0;
  });

  useEffect(() => {
    if (!activeHazard) return;
    const targetIdx = HAZARDS.findIndex((h) => h.id === activeHazard);
    if (targetIdx < 0) return;

    setWheelPos((prev) => {
      const currentWrapped = wrapIndex(prev, TOTAL_ITEMS);
      const delta = shortestSignedDelta(currentWrapped, targetIdx, TOTAL_ITEMS);
      return Math.abs(delta) < 0.01 ? prev : Math.round(prev + delta);
    });
  }, [activeHazard]);

  const stepBy = (dir: -1 | 1) => {
    const nextPos = Math.round(wheelPos + dir);
    setWheelPos(nextPos);
    const hazard = HAZARDS[wrapIndex(nextPos, TOTAL_ITEMS)];
    if (hazard) onSelectHazard(hazard.id);
  };

  const handleSelect = (targetIndex: number) => {
    const currentWrapped = wrapIndex(wheelPos, TOTAL_ITEMS);
    const delta = shortestSignedDelta(currentWrapped, targetIndex, TOTAL_ITEMS);
    setWheelPos((prev) => Math.round(prev + delta));
    const hazard = HAZARDS[targetIndex];
    if (hazard) onSelectHazard(hazard.id);
  };

  return (
    <div
      role="group"
      aria-label="Velg kartlag"
      className={cn(
        "inline-flex h-11 w-[510px] items-center rounded-full border px-1.5 shadow-lg backdrop-blur-xl transition-colors duration-600 ease-in-out",
        isAerial
          ? "border-white/80 bg-white/80"
          : "border-white/50 bg-white/45",
      )}
    >
      <button
        type="button"
        onClick={() => stepBy(-1)}
        aria-label="Forrige kartlag"
        title="Forrige kartlag"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
          isAerial
            ? "text-foreground/80 hover:bg-white/70 hover:text-foreground"
            : "text-foreground/80 hover:bg-white/55 hover:text-foreground",
        )}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>

      <div
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
        }}
        className="relative h-full flex-1 select-none overflow-hidden"
      >
        {HAZARDS.map((hazard, index) => {
          const delta = shortestSignedDelta(
            wrapIndex(wheelPos, TOTAL_ITEMS),
            index,
            TOTAL_ITEMS,
          );
          const x = getCircularOffsetPx(wheelPos, index);
          const isCentered = Math.abs(delta) < 0.35 && activeHazard === hazard.id;

          return (
            <button
              key={hazard.id}
              type="button"
              onClick={() => handleSelect(index)}
              style={{
                transform: `translate3d(calc(-50% + ${x}px), -50%, 0) scale(${isCentered ? 1.03 : 0.96})`,
                transition:
                  "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms, color 150ms",
              }}
              className={cn(
                "absolute top-1/2 left-1/2 shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap",
                isCentered
                  ? "z-10 bg-primary text-primary-foreground shadow-sm"
                  : isAerial
                    ? "text-foreground/90 hover:bg-white/55 hover:text-foreground"
                    : "text-foreground/85 hover:bg-white/45 hover:text-foreground",
              )}
            >
              {shortLabels[hazard.id] ?? hazard.title}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => stepBy(1)}
        aria-label="Neste kartlag"
        title="Neste kartlag"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
          isAerial
            ? "text-foreground/80 hover:bg-white/70 hover:text-foreground"
            : "text-foreground/80 hover:bg-white/55 hover:text-foreground",
        )}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
