import { ClientOnly } from "@tanstack/react-router";
import { Check, ClipboardList, Copy, MapPin, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { AddressSearch } from "@/components/grunnsjekk/address-search";
import { BrandMark } from "@/components/grunnsjekk/brand-mark";
import { HazardCard } from "@/components/grunnsjekk/hazard-card";
import HazardMap from "@/components/grunnsjekk/hazard-map";
import {
  HAZARDS,
  type HazardId,
  type LayerState,
  type SelectedPlace,
} from "@/lib/hazards";

function MapFallback() {
  return (
    <div className="flex size-full items-center justify-center bg-secondary text-sm text-muted-foreground">
      Laster kart…
    </div>
  );
}

const SHORT_LABELS: Record<HazardId, string> = {
  kvikkleire: "Kvikkleire",
  flom: "Flom",
  radon: "Radon",
  steinsprang: "Steinsprang",
  kulturminner: "Naturvern",
  terreng: "Terreng",
};

const URL_SLUGS: Record<HazardId, string> = {
  kvikkleire: "kvikkleire",
  flom: "flom",
  radon: "radon",
  steinsprang: "steinsprang",
  kulturminner: "naturvern",
  terreng: "terreng",
};

const SLUG_TO_HAZARD: Record<string, HazardId> = {
  kvikkleire: "kvikkleire",
  flom: "flom",
  radon: "radon",
  steinsprang: "steinsprang",
  naturvern: "kulturminner",
  kulturminner: "kulturminner",
  terreng: "terreng",
};

const MAP_CHECKLIST = [
  "Søk opp en adresse eller bruk «Min posisjon» for å plassere markøren.",
  "Bytt mellom kartlagene øverst for å se om området ligger i markerte soner.",
  "Slå på «Tomtegrenser» og zoom inn for å se hvordan soner treffer tomten.",
  "Bruk «Flyfoto» og 3D-knappen til høyre for å vurdere terreng, elver og helning.",
];

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildPlaceSearch(place: SelectedPlace | null, hazardId: HazardId | null): string {
  if (!place) return "/";
  const params = new URLSearchParams();

  if (place.label === "Din posisjon" || place.label === "Delt posisjon") {
    params.set("pos", `${place.lat.toFixed(5)},${place.lon.toFixed(5)}`);
  } else {
    const city = place.detail?.split(",").pop()?.trim();
    const raw =
      city && !place.label.toLowerCase().includes(city.toLowerCase())
        ? `${place.label} ${city}`
        : place.label;
    const placeSlug = toSlug(raw);
    if (!placeSlug) return "/";
    params.set("sted", placeSlug);
  }

  if (hazardId && hazardId !== "kvikkleire") {
    params.set("lag", URL_SLUGS[hazardId]);
  }
  return `/?${params.toString()}`;
}

const ITEM_SLOTS: Record<HazardId, number> = {
  kvikkleire: 128,
  flom: 96,
  radon: 106,
  steinsprang: 148,
  kulturminner: 134,
  terreng: 114,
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
    const currSlot = currHazard ? ITEM_SLOTS[currHazard.id] : 120;
    const nextSlot = nextHazard ? ITEM_SLOTS[nextHazard.id] : 120;
    const stepDistance = (currSlot + nextSlot) / 2;

    totalPx += dir * step * stepDistance;
    cursor = wrapIndex(cursor + dir * step, TOTAL_ITEMS);
    remaining -= step;
  }

  return totalPx;
}
export function HazardCheck() {
  const [activeHazard, setActiveHazard] = useState<HazardId | null>("kvikkleire");
  const [selected, setSelected] = useState<SelectedPlace | null>(null);
  const [clearSignal, setClearSignal] = useState(0);
  const [locating, setLocating] = useState(false);
  const [copied, setCopied] = useState(false);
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
  const initialLoadDone = useRef(false);

  const [wheelPos, setWheelPos] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startPos: number;
    moved: boolean;
  } | null>(null);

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

  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    const params = new URLSearchParams(window.location.search);
    const stedParam = params.get("sted")?.trim().toLowerCase();
    const posParam = params.get("pos")?.trim();
    const lagParam = params.get("lag")?.trim().toLowerCase();

    if (lagParam && SLUG_TO_HAZARD[lagParam]) {
      const hazardId = SLUG_TO_HAZARD[lagParam];
      setActiveHazard(hazardId);
      const idx = HAZARDS.findIndex((h) => h.id === hazardId);
      if (idx >= 0) setWheelPos(idx);
    }

    if (posParam) {
      const [latStr, lonStr] = posParam.split(",");
      const lat = Number(latStr);
      const lon = Number(lonStr);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        setSelected({
          label: "Delt posisjon",
          detail: `${lat.toFixed(5)}° N, ${lon.toFixed(5)}° Ø`,
          lat,
          lon,
        });
        return;
      }
    }

    if (!stedParam) return;
    const addressQuery = stedParam.replace(/-/g, " ");

    const url =
      ["https:/", "ws.geonorge.no", "adresser", "v1", "sok"].join("/") +
      `?sok=${encodeURIComponent(addressQuery)}&treffPerSide=1`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        const hit = data?.adresser?.[0];
        if (!hit?.representasjonspunkt) return;
        const label = hit.adressetekst || addressQuery;
        const detail = [hit.postnummer, hit.poststed, hit.kommunenavn].filter(Boolean).join(" ");
        setSelected({
          label,
          detail: detail || null,
          lat: hit.representasjonspunkt.lat,
          lon: hit.representasjonspunkt.lon,
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!initialLoadDone.current) return;
    const nextUrl = buildPlaceSearch(selected, activeHazard);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [selected, activeHazard]);

  const layers: LayerState = {
    kvikkleire: activeHazard === "kvikkleire",
    flom: activeHazard === "flom",
    radon: activeHazard === "radon",
    steinsprang: activeHazard === "steinsprang",
    kulturminner: activeHazard === "kulturminner",
    terreng: activeHazard === "terreng",
  };

  useEffect(() => {
    const nearestIdx = wrapIndex(Math.round(wheelPos), TOTAL_ITEMS);
    const hazard = HAZARDS[nearestIdx];
    if (hazard && isDragging && activeHazard !== hazard.id) {
      setActiveHazard(hazard.id);
    }
  }, [wheelPos, isDragging, activeHazard]);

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
      if (hazard) setActiveHazard(hazard.id);
    }
  };

  const handleMobileSelect = (targetIndex: number) => {
    const currentWrapped = wrapIndex(wheelPos, TOTAL_ITEMS);
    const delta = shortestSignedDelta(currentWrapped, targetIndex, TOTAL_ITEMS);
    setWheelPos((prev) => Math.round(prev + delta));
    const hazard = HAZARDS[targetIndex];
    if (hazard) setActiveHazard(hazard.id);
  };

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

  const toggleHazard = (id: HazardId) => {
    setActiveHazard((current) => (current === id ? null : id));
  };

  const clearSelected = () => {
    setSelected(null);
    setClearSignal((n) => n + 1);
  };

  const copyPlaceLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Lenke kopiert til utklippstavlen!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Kunne ikke kopiere lenken.");
    }
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Nettleseren din støtter ikke posisjon.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        setSelected({
          label: "Din posisjon",
          detail: null,
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      () => {
        setLocating(false);
        toast.error("Vi fikk ikke hentet posisjonen din. Sjekk at stedstjenester er slått på.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const currentHazardInfo = HAZARDS.find((h) => h.id === activeHazard);

  return (
    <div className="relative flex min-h-dvh flex-col bg-background lg:grid lg:h-dvh lg:grid-cols-[minmax(400px,480px)_minmax(0,1fr)] lg:overflow-hidden">
      <div className="contents lg:block lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-border">
        <header className="order-1 flex h-11 shrink-0 items-center gap-2 px-4 lg:h-auto lg:gap-2.5 lg:px-8 lg:pt-8">
          <BrandMark className="size-7 lg:size-8" />
          <span className="font-display text-lg font-semibold tracking-tight lg:text-xl">
            Stedssjekk
          </span>
        </header>

        <div className="order-2 px-4 pt-1 pb-2.5 lg:px-8 lg:pt-8 lg:pb-0">
          <h1 className="font-display text-xl font-semibold leading-tight tracking-tight text-balance lg:text-4xl lg:leading-[1.15]">
            Sjekk en adresse i Norge
          </h1>
          <p className="mt-1 truncate text-xs text-muted-foreground lg:mt-2.5 lg:whitespace-normal lg:text-base lg:leading-relaxed">
            Velg kategori og søk opp en adresse eller et område.
          </p>
        </div>

        <div className="hidden lg:block lg:px-8 lg:pt-6">
          <AddressSearch
            clearSignal={clearSignal}
            locating={locating}
            onLocate={locate}
            onSelect={(hit) => {
              setSelected({ label: hit.label, detail: hit.detail, lat: hit.lat, lon: hit.lon });
            }}
          />
        </div>

        <main className="order-4 space-y-4 px-4 pb-6 pt-4 lg:px-8 lg:pt-5">
          {selected && (
            <div className="rounded-lg border border-primary bg-card p-4 shadow-card">
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <MapPin className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Valgt adresse
                  </p>
                  <p className="truncate font-medium">{selected.label}</p>
                  {selected.detail && (
                    <p className="truncate text-sm text-muted-foreground">{selected.detail}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearSelected}
                  aria-label="Fjern valgt adresse"
                  title="Fjern valgt adresse"
                  className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-xs text-muted-foreground">
                  Del kartet med denne plasseringen
                </span>
                <button
                  type="button"
                  onClick={copyPlaceLink}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary/80 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-primary" aria-hidden="true" />
                      <span>Kopiert!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Kopier lenke</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {currentHazardInfo ? (
            <HazardCard hazard={currentHazardInfo} />
          ) : (
            <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              Trykk på en av kategoriene på kartet for å se soner og forklaring.
            </p>
          )}
        </main>
        <footer className="order-5 px-4 pb-8 lg:px-8">
          <div className="rounded-lg border border-border bg-secondary p-4 text-xs leading-relaxed text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">Kilder:</span> Adressesøk,
              eiendomsgrenser og terrenghelning fra Kartverket. Kvikkleire, flom og steinsprang fra
              NVE. Radon fra NGU. Naturvern fra Miljødirektoratet. Kartgrunnlag fra OpenStreetMap
              via OpenFreeMap, flyfoto fra Esri.
            </p>
            <p className="mt-2">
              <span className="font-semibold text-foreground">Viktig:</span> Kartene er veiledende
              oversiktskart og viser ikke forholdene for den enkelte eiendom. De erstatter ikke
              tilstandsrapport, radonmåling eller faglig vurdering av grunnforholdene. Stedssjekk
              tar ikke ansvar for beslutninger som tas på bakgrunn av kartene.
            </p>
          </div>
        </footer>
      </div>

      <section
        aria-label="Kart"
        className="relative order-3 h-[560px] shrink-0 lg:order-none lg:h-dvh"
      >
        <div className="absolute inset-x-3 top-3 z-20 lg:hidden">
          <AddressSearch
            clearSignal={clearSignal}
            locating={locating}
            onLocate={locate}
            onSelect={(hit) => {
              setSelected({ label: hit.label, detail: hit.detail, lat: hit.lat, lon: hit.lon });
            }}
          />
        </div>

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
        <div className="absolute bottom-6 left-1/2 z-20 w-[calc(100%-3rem)] max-w-[380px] -translate-x-1/2 lg:hidden">
          <div className="overflow-hidden rounded-full border border-border bg-card shadow-lg">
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
              className="relative h-13 w-full touch-pan-y select-none overflow-hidden"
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
                      transform: `translate3d(calc(-50% + ${x}px), -50%, 0) scale(${isCentered ? 1.08 : 0.94})`,
                      transition: isDragging
                        ? "transform 80ms ease-out, background-color 150ms, color 150ms"
                        : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms, color 150ms",
                    }}
                    className={`absolute top-1/2 left-1/2 shrink-0 rounded-full px-4 py-1.5 text-base font-semibold whitespace-nowrap ${
                      isCentered
                        ? "z-10 bg-primary text-primary-foreground shadow-sm"
                        : "text-foreground/75 hover:text-foreground"
                    }`}
                  >
                    {SHORT_LABELS[hazard.id]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="hidden lg:absolute lg:top-5 lg:left-4 lg:z-20 lg:flex">
          <div
            role="group"
            aria-label="Velg kartlag"
            className="inline-flex rounded-full border border-border bg-card p-1 shadow-lg"
          >
            {HAZARDS.map((hazard) => {
              const isActive = activeHazard === hazard.id;
              return (
                <button
                  key={hazard.id}
                  type="button"
                  onClick={() => toggleHazard(hazard.id)}
                  className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "scale-105 bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {SHORT_LABELS[hazard.id]}
                </button>
              );
            })}
          </div>
        </div>

        <ClientOnly fallback={<MapFallback />}>
          <HazardMap
            layers={layers}
            selected={selected}
            onMovePin={(lat, lon) =>
              setSelected((prev) =>
                prev
                  ? {
                      ...prev,
                      detail: `${lat.toFixed(5)}° N, ${lon.toFixed(5)}° Ø`,
                      lat,
                      lon,
                    }
                  : null,
              )
            }
          />
        </ClientOnly>
      </section>
    </div>
  );
}
