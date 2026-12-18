import { ClientOnly } from "@tanstack/react-router";
import { Check, Copy, MapPin, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { AddressSearch } from "@/components/grunnsjekk/address-search";
import { BrandMark } from "@/components/grunnsjekk/brand-mark";
import { HazardCard } from "@/components/grunnsjekk/hazard-card";
import HazardMap, { MapCreditsPill, type Basemap } from "@/components/grunnsjekk/hazard-map";
import { MobileLayerWheel } from "@/components/grunnsjekk/mobile-layer-wheel";
import { QuickGuideBox } from "@/components/grunnsjekk/quick-guide-box";
import {
  HAZARDS,
  type HazardId,
  type LayerState,
  type SelectedPlace,
} from "@/lib/hazards";
import { cn } from "@/lib/utils";

function MapFallback() {
  return (
    <div className="flex size-full items-center justify-center bg-[#eef2f0] text-sm text-muted-foreground">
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
  veitrafikkstoy: "Veistøy",
  jernbanestoy: "Togstøy",
};

const URL_SLUGS: Record<HazardId, string> = {
  kvikkleire: "kvikkleire",
  flom: "flom",
  radon: "radon",
  steinsprang: "steinsprang",
  kulturminner: "naturvern",
  terreng: "terreng",
  veitrafikkstoy: "veistoy",
  jernbanestoy: "togstoy",
};

const SLUG_TO_HAZARD: Record<string, HazardId> = {
  kvikkleire: "kvikkleire",
  flom: "flom",
  radon: "radon",
  steinsprang: "steinsprang",
  naturvern: "kulturminner",
  kulturminner: "kulturminner",
  terreng: "terreng",
  veistoy: "veitrafikkstoy",
  veitrafikkstoy: "veitrafikkstoy",
  togstoy: "jernbanestoy",
  jernbanestoy: "jernbanestoy",
};

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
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

export function HazardCheck() {
  const [activeHazard, setActiveHazard] = useState<HazardId | null>("kvikkleire");
  const [basemap, setBasemap] = useState<Basemap>("kart");
  const [showPropertyBorders, setShowPropertyBorders] = useState(false);
  const [selected, setSelected] = useState<SelectedPlace | null>(null);
  const [clearSignal, setClearSignal] = useState(0);
  const [locating, setLocating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showZoomHint, setShowZoomHint] = useState(false);
  const [pageMounted, setPageMounted] = useState(false);
  const initialLoadDone = useRef(false);

  const isAerial = basemap === "flyfoto";
  const currentHazardInfo = HAZARDS.find((h) => h.id === activeHazard);

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setPageMounted(true);
    }, 1200);
    return () => window.clearTimeout(fallbackTimer);
  }, []);

  useEffect(() => {
    setShowZoomHint(false);
    if (!currentHazardInfo?.zoomHint) return;
    const timer = window.setTimeout(() => {
      setShowZoomHint(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [currentHazardInfo?.id, currentHazardInfo?.zoomHint]);

  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    const params = new URLSearchParams(window.location.search);
    const stedParam = params.get("sted")?.trim().toLowerCase();
    const posParam = params.get("pos")?.trim();
    const lagParam = params.get("lag")?.trim().toLowerCase();

    if (lagParam && SLUG_TO_HAZARD[lagParam]) {
      setActiveHazard(SLUG_TO_HAZARD[lagParam]);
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
    veitrafikkstoy: activeHazard === "veitrafikkstoy",
    jernbanestoy: activeHazard === "jernbanestoy",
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

  return (
    <div
      className={cn(
        "relative flex min-h-dvh flex-col bg-[#eef2f0] transition-opacity duration-600 ease-out lg:block lg:h-dvh lg:overflow-hidden",
        pageMounted ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        className={cn(
          "contents lg:fixed lg:top-4 lg:bottom-4 lg:left-4 lg:z-30 lg:block lg:w-[440px] lg:overflow-y-auto lg:rounded-3xl lg:border lg:shadow-2xl lg:backdrop-blur-xl lg:transition-colors lg:duration-600 lg:ease-in-out",
          isAerial
            ? "lg:border-white/80 lg:bg-white/80"
            : "lg:border-white/50 lg:bg-white/45",
        )}
      >
        <div
          className={cn(
            "relative z-20 order-1 rounded-b-3xl border-b px-4 py-3 text-center shadow-lg backdrop-blur-xl transition-colors duration-600 ease-in-out lg:rounded-none lg:border-0 lg:bg-transparent lg:px-7 lg:pt-7 lg:pb-0 lg:shadow-none lg:backdrop-blur-none",
            isAerial
              ? "border-white/80 bg-white/80"
              : "border-white/50 bg-white/45",
          )}
        >
          <header className="flex items-center justify-center gap-2 lg:gap-2.5">
            <BrandMark className="size-7 lg:size-8" />
            <span className="font-display text-lg font-semibold tracking-tight lg:text-xl">
              Stedssjekk
            </span>
          </header>

          <div className="pt-1.5 lg:pt-6">
            <h1 className="font-display text-xl font-semibold leading-tight tracking-tight text-balance lg:text-3xl lg:leading-[1.15]">
              Sjekk en adresse i Norge
            </h1>
            <p className="mt-1 truncate text-xs text-muted-foreground lg:mt-2 lg:whitespace-normal lg:text-sm lg:leading-relaxed">
              Velg kategori og søk opp en adresse eller et område.
            </p>
          </div>
        </div>

        <div className="hidden lg:block lg:px-7 lg:pt-5">
          <AddressSearch
            clearSignal={clearSignal}
            locating={locating}
            onLocate={locate}
            isAerial={isAerial}
            onSelect={(hit) => {
              setSelected({ label: hit.label, detail: hit.detail, lat: hit.lat, lon: hit.lon });
            }}
          />
        </div>

        <div
          className={cn(
            "relative z-20 order-4 -mt-6 flex-1 rounded-t-3xl border-t shadow-[0_-8px_24px_-4px_rgba(0,0,0,0.08)] backdrop-blur-xl transition-colors duration-600 ease-in-out lg:mt-0 lg:flex-none lg:rounded-none lg:border-0 lg:bg-transparent lg:shadow-none lg:backdrop-blur-none",
            isAerial
              ? "border-white/80 bg-white/80"
              : "border-white/50 bg-white/45",
          )}
        >
          {/* Mobil kartkreditering plassert midt i den frostede glasskanten øverst på infokortet */}
          <div className="flex items-center justify-center py-2 lg:hidden">
            <MapCreditsPill
              isAerial={isAerial}
              showPropertyBorders={showPropertyBorders}
              variant="mobile"
            />
          </div>

          <main className="space-y-4 px-4 pb-6 pt-0 lg:px-7 lg:pt-5">
            {selected && (
              <div
                className={cn(
                  "rounded-2xl border p-4 shadow-card transition-colors duration-600 ease-in-out",
                  isAerial
                    ? "border-primary/40 bg-white/75"
                    : "border-primary/35 bg-white/55",
                )}
              >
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
                    className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/60 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/10 pt-3">
                  <span className="text-xs text-muted-foreground">
                    Del kartet med denne plasseringen
                  </span>
                  <button
                    type="button"
                    onClick={copyPlaceLink}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/60 bg-white/65 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-white/85 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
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
              <p className="rounded-2xl border border-dashed border-black/15 bg-white/40 p-4 text-sm text-muted-foreground">
                Trykk på en av kategoriene på kartet for å se soner og forklaring.
              </p>
            )}
          </main>

          <footer className="px-4 pb-8 lg:px-7 lg:pb-7">
            <div
              className={cn(
                "rounded-2xl border p-4 text-xs leading-relaxed text-muted-foreground transition-colors duration-600 ease-in-out",
                isAerial
                  ? "border-black/10 bg-white/65"
                  : "border-white/50 bg-white/45",
              )}
            >
              <p>
                <span className="font-semibold text-foreground">Kilder:</span> Adressesøk,
                eiendomsgrenser og terrenghelning fra Kartverket. Kvikkleire, flom og steinsprang fra
                NVE. Radon fra NGU. Naturvern fra Miljødirektoratet. Veitrafikkstøy fra Statens
                vegvesen og jernbanestøy fra Bane NOR. Kartgrunnlag fra OpenStreetMap via
                OpenFreeMap, flyfoto fra Esri.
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
      </div>

      <section
        aria-label="Kart"
        className="relative order-3 -mt-[106px] h-[692px] shrink-0 lg:order-none lg:mt-0 lg:h-dvh lg:w-full"
      >
        <div className="absolute left-3 right-[66px] top-[118px] z-20 lg:hidden">
          <AddressSearch
            clearSignal={clearSignal}
            locating={locating}
            onLocate={locate}
            isAerial={isAerial}
            onSelect={(hit) => {
              setSelected({ label: hit.label, detail: hit.detail, lat: hit.lat, lon: hit.lon });
            }}
          />
        </div>

        <QuickGuideBox isAerial={isAerial} />

        {showZoomHint && currentHazardInfo?.zoomHint && (
          <div className="pointer-events-none absolute bottom-[106px] left-1/2 z-20 flex -translate-x-1/2 justify-center animate-in fade-in slide-in-from-bottom-1 duration-300 lg:hidden">
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur-xl transition-colors duration-600 ease-in-out",
                isAerial
                  ? "border-white/80 bg-white/80"
                  : "border-white/50 bg-white/45",
              )}
            >
              <Search className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="whitespace-nowrap">{currentHazardInfo.zoomHint}</span>
            </div>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-5 z-20 lg:contents">
          <MobileLayerWheel
            activeHazard={activeHazard}
            shortLabels={SHORT_LABELS}
            isAerial={isAerial}
            onSelectHazard={(id) => setActiveHazard(id)}
          />
        </div>

        <div className="hidden lg:absolute lg:top-4 lg:left-[472px] lg:z-20 lg:flex lg:flex-col lg:items-start lg:gap-2">
          <div
            role="group"
            aria-label="Velg kartlag"
            className={cn(
              "inline-flex max-w-[calc(100vw-820px)] flex-wrap gap-0.5 rounded-full border p-1 shadow-lg backdrop-blur-xl transition-colors duration-600 ease-in-out",
              isAerial
                ? "border-white/80 bg-white/80"
                : "border-white/50 bg-white/45",
            )}
          >
            {HAZARDS.map((hazard) => {
              const isActive = activeHazard === hazard.id;
              return (
                <button
                  key={hazard.id}
                  type="button"
                  onClick={() => toggleHazard(hazard.id)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : isAerial
                        ? "text-foreground/90 hover:bg-white/60 hover:text-foreground"
                        : "text-foreground/85 hover:bg-white/45 hover:text-foreground",
                  )}
                >
                  {SHORT_LABELS[hazard.id]}
                </button>
              );
            })}
          </div>

          {showZoomHint && currentHazardInfo?.zoomHint && (
            <div
              className={cn(
                "pointer-events-none inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur-xl transition-colors duration-600 ease-in-out animate-in fade-in slide-in-from-top-1 duration-300",
                isAerial
                  ? "border-white/80 bg-white/80"
                  : "border-white/50 bg-white/45",
              )}
            >
              <Search className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{currentHazardInfo.zoomHint}</span>
            </div>
          )}
        </div>

        <ClientOnly fallback={<MapFallback />}>
          <HazardMap
            layers={layers}
            selected={selected}
            basemap={basemap}
            onBasemapChange={setBasemap}
            showPropertyBorders={showPropertyBorders}
            onTogglePropertyBorders={() => setShowPropertyBorders((current) => !current)}
            onMapReady={() => setPageMounted(true)}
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
