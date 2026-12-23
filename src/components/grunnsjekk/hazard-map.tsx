import "maplibre-gl/dist/maplibre-gl.css";

import { Box, Grid2x2, Layers, Minus, Plus, X } from "lucide-react";
import {
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type RasterTileSource,
} from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  HAZARDS,
  discoverWmsLayer,
  wmsTileUrl,
  type Hazard,
  type HazardId,
  type LayerState,
  type SelectedPlace,
} from "@/lib/hazards";
import { cn } from "@/lib/utils";

const BASE_STYLE = ["https:/", "tiles" + ".openfreemap.org", "styles", "positron"].join("/");

const AERIAL_TILES = [
  "https:/",
  "server" + ".arcgisonline.com",
  "ArcGIS",
  "rest",
  "services",
  "World_Imagery",
  "MapServer",
  "tile",
  "{z}",
  "{y}",
  "{x}",
].join("/");

const PROPERTY_WMS_TILES = [
  "https:/",
  "wms" + ".geonorge.no",
  "skwms1",
  "wms.matrikkelkart?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=matrikkelkart&SRS=EPSG:3857&STYLES=&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}",
].join("/");

const OSLO: [number, number] = [10.7522, 59.9139];
const AERIAL_LAYER = "flyfoto";
const PROPERTY_LAYER = "eiendomsgrenser";
const BUILDINGS_LAYER = "bygninger-3d";
const BUILDING_COLOR = "#dfe5e3";

export type Basemap = "kart" | "flyfoto";

interface HazardMapProps {
  layers: LayerState;
  selected: SelectedPlace | null;
  basemap: Basemap;
  onBasemapChange: (basemap: Basemap) => void;
  onMovePin?: (lat: number, lon: number) => void;
  showPropertyBorders: boolean;
  onTogglePropertyBorders: () => void;
  onMapReady?: () => void;
}

function getHazardOpacity(hazardId: HazardId, isAerial: boolean): number {
  if (hazardId === "grunnforurensning") {
    return isAerial ? 0.92 : 0.45;
  }
  return isAerial ? 0.9 : 0.65;
}

function createPinElement(draggable: boolean): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.style.display = "flex";
  wrapper.style.flexDirection = "column";
  wrapper.style.alignItems = "center";
  wrapper.style.cursor = draggable ? "grab" : "default";
  wrapper.style.userSelect = "none";

  const badgeHtml = draggable
    ? `<div data-pin-hint="true" style="background:#ffffff;color:#0f4c3a;border:1px solid #d1d5db;border-radius:9999px;padding:3px 9px;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.16);margin-bottom:4px;">Dra for å justere</div>`
    : "";

  wrapper.innerHTML = `${badgeHtml}<svg width="32" height="40" viewBox="0 0 32 40" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.28));display:block;"><path d="M16 0C7.163 0 0 7.163 0 16c0 11.2 16 24 16 24s16-12.8 16-24C32 7.163 24.837 0 16 0z" fill="#0f4c3a"/><circle cx="16" cy="15" r="6" fill="#ffffff"/></svg>`;

  return wrapper;
}

function MapButton({
  label,
  onClick,
  pressed,
  isAerial,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  isAerial: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
      onClick={onClick}
      className={cn(
        "flex size-11 items-center justify-center border-b transition-colors duration-600 ease-in-out last:border-b-0 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
        isAerial ? "border-white/70" : "border-white/50",
        pressed
          ? "bg-primary text-primary-foreground"
          : isAerial
            ? "bg-transparent text-foreground hover:bg-white/60"
            : "bg-transparent text-foreground hover:bg-white/45",
      )}
    >
      {children}
    </button>
  );
}

export function MapCreditsPill({
  isAerial,
  showPropertyBorders,
  activeHazards = [],
  variant = "desktop",
}: {
  isAerial: boolean;
  showPropertyBorders: boolean;
  activeHazards?: Hazard[];
  variant?: "desktop" | "mobile";
}) {
  const isMobile = variant === "mobile";

  return (
    <div
      className={cn(
        "pointer-events-auto inline-flex max-w-full items-center overflow-hidden rounded-full border transition-colors duration-600 ease-in-out",
        isMobile
          ? cn(
              "px-2.5 py-[1px] text-[9.5px] leading-tight text-foreground/35",
              isAerial ? "border-black/10 bg-white/75" : "border-white/100 bg-white/60",
            )
          : cn(
              "px-2.5 py-[1px] text-[9.5px] leading-tight text-foreground/70 shadow-xs backdrop-blur-md",
              isAerial ? "border-white/50 bg-white/55" : "border-white/35 bg-white/35",
            ),
      )}
    >
      {activeHazards.map((hazard) => (
        <span
          key={hazard.id}
          className="inline-flex items-center whitespace-nowrap"
        >
          {hazard.attributionUrl ? (
            <a
              href={hazard.attributionUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:underline"
            >
              {hazard.attributionText}
            </a>
          ) : (
            <span>{hazard.attributionText}</span>
          )}
          <span className="mx-1.5 opacity-60">|</span>
        </span>
      ))}

      <span
        aria-hidden={!showPropertyBorders}
        className={cn(
          "inline-flex items-center overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-600 ease-in-out",
          showPropertyBorders ? "max-w-[160px] opacity-100" : "max-w-0 opacity-0",
        )}
      >
        <span>Eiendom © Kartverket</span>
        <span className="mx-1.5 opacity-60">|</span>
      </span>

      <span
        aria-hidden={!isAerial}
        className={cn(
          "inline-block overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-600 ease-in-out",
          isAerial ? "max-w-[140px] opacity-100" : "pointer-events-none max-w-0 opacity-0",
        )}
      >
        Flyfoto © Esri, Maxar
      </span>

      <span
        aria-hidden={isAerial}
        className={cn(
          "inline-block overflow-hidden truncate whitespace-nowrap transition-[max-width,opacity] duration-600 ease-in-out",
          isAerial ? "pointer-events-none max-w-0 opacity-0" : "max-w-[340px] opacity-100",
        )}
      >
        ©{" "}
        <a
          href="https://openfreemap.org"
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          OpenFreeMap
        </a>{" "}
        ©{" "}
        <a
          href="https://www.openmaptiles.org/"
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          OpenMapTiles
        </a>{" "}
        Data from{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          OpenStreetMap
        </a>
      </span>
    </div>
  );
}

export default function HazardMap({
  layers,
  selected,
  basemap,
  onBasemapChange,
  onMovePin,
  showPropertyBorders,
  onTogglePropertyBorders,
  onMapReady,
}: HazardMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const markerDraggableRef = useRef<boolean | null>(null);
  const onMovePinRef = useRef(onMovePin);
  onMovePinRef.current = onMovePin;
  const onMapReadyRef = useRef(onMapReady);
  onMapReadyRef.current = onMapReady;
  const skipNextFlyRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [tilted, setTilted] = useState(false);
  const [mobileLayersOpen, setMobileLayersOpen] = useState(false);

  const isAerial = basemap === "flyfoto";
  const activeHazards = HAZARDS.filter((hazard) => Boolean(layers[hazard.id]));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setWorkerUrl(workerUrl);
    const map = new MapLibreMap({
      container,
      style: BASE_STYLE,
      center: OSLO,
      zoom: 12,
      maxPitch: 70,
      attributionControl: false,
    });

    mapRef.current = map;

    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

    const handleCustomWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !isMac) {
        if (!map.scrollZoom.isEnabled()) {
          map.scrollZoom.enable();
        }
        return;
      }

      if (map.scrollZoom.isEnabled()) {
        map.scrollZoom.disable();
      }
      e.preventDefault();
      const rect = container.getBoundingClientRect();
      const point: [number, number] = [e.clientX - rect.left, e.clientY - rect.top];
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const nextZoom = map.getZoom() + delta * 0.0025;

      map.zoomTo(nextZoom, {
        around: map.unproject(point),
        duration: 0,
      });
    };

    container.addEventListener("wheel", handleCustomWheel, { capture: true, passive: false });

    map.on("load", () => {
      if (map.getSource("openmaptiles")) {
        map.addLayer({
          id: BUILDINGS_LAYER,
          type: "fill-extrusion",
          source: "openmaptiles",
          "source-layer": "building",
          minzoom: 14,
          layout: { visibility: "none" },
          paint: {
            "fill-extrusion-color": BUILDING_COLOR,
            "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
            "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
            "fill-extrusion-opacity": 0.9,
          },
        });
      }

      map.addSource(AERIAL_LAYER, {
        type: "raster",
        tiles: [AERIAL_TILES],
        tileSize: 256,
        maxzoom: 19,
      });
      map.addLayer({
        id: AERIAL_LAYER,
        type: "raster",
        source: AERIAL_LAYER,
        layout: { visibility: "visible" },
        paint: {
          "raster-opacity": 0,
          "raster-opacity-transition": { duration: 600, delay: 0 },
          "raster-fade-duration": 300,
        },
      });

      for (const hazard of HAZARDS) {
        const isTerrain = hazard.id === "terreng";
        const tileUrl = isTerrain
          ? wmsTileUrl(hazard).replace("width=256&height=256", "width=512&height=512")
          : wmsTileUrl(hazard);

        map.addSource(hazard.id, {
          type: "raster",
          tiles: [tileUrl],
          tileSize: isTerrain ? 512 : 256,
        });
        map.addLayer({
          id: hazard.id,
          type: "raster",
          source: hazard.id,
          layout: { visibility: "none" },
          paint: {
            "raster-opacity": 0,
            "raster-opacity-transition": { duration: 350, delay: 0 },
            "raster-fade-duration": 250,
            ...(hazard.id === "grunnforurensning"
              ? {
                  "raster-brightness-min": 0.24,
                  "raster-contrast": -0.05,
                }
              : {}),
          },
        });

        if (hazard.autoDiscoverLayers) {
          void discoverWmsLayer(hazard).then(({ layers: discoveredLayers, style }) => {
            const currentMap = mapRef.current;
            if (!currentMap) return;
            const src = currentMap.getSource(hazard.id) as RasterTileSource | undefined;
            if (src) {
              src.setTiles([wmsTileUrl(hazard, discoveredLayers, style)]);
            }
          });
        }
      }

      map.addSource(PROPERTY_LAYER, {
        type: "raster",
        tiles: [PROPERTY_WMS_TILES],
        tileSize: 256,
        minzoom: 14,
      });
      map.addLayer({
        id: PROPERTY_LAYER,
        type: "raster",
        source: PROPERTY_LAYER,
        layout: { visibility: "none" },
        paint: { "raster-opacity": 0.95 },
      });

      setReady(true);
      onMapReadyRef.current?.();
    });
    return () => {
      container.removeEventListener("wheel", handleCustomWheel, { capture: true });
      markerRef.current?.remove();
      markerRef.current = null;
      markerDraggableRef.current = null;
      mapRef.current = null;
      setReady(false);
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    const hideTimers: number[] = [];

    for (const hazard of HAZARDS) {
      const isVisible = Boolean(layers[hazard.id]);
      if (hazard.id === "grunnforurensning") {
        map.setPaintProperty(
          hazard.id,
          "raster-brightness-min",
          isAerial ? 0.34 : 0.24,
        );
        map.setPaintProperty(
          hazard.id,
          "raster-contrast",
          isAerial ? 0.22 : -0.05,
        );
      }

      if (isVisible) {
        map.setLayoutProperty(hazard.id, "visibility", "visible");
        map.setPaintProperty(hazard.id, "raster-opacity", getHazardOpacity(hazard.id, isAerial));
      } else {
        map.setPaintProperty(hazard.id, "raster-opacity", 0);
        const timer = window.setTimeout(() => {
          const currentMap = mapRef.current;
          if (!currentMap) return;
          currentMap.setLayoutProperty(hazard.id, "visibility", "none");
        }, 360);
        hideTimers.push(timer);
      }
    }

    return () => {
      for (const timer of hideTimers) {
        window.clearTimeout(timer);
      }
    };
  }, [layers, isAerial, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setLayoutProperty(
      PROPERTY_LAYER,
      "visibility",
      showPropertyBorders ? "visible" : "none",
    );
  }, [showPropertyBorders, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setPaintProperty(AERIAL_LAYER, "raster-opacity", isAerial ? 1 : 0);
  }, [isAerial, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (map.getLayer(BUILDINGS_LAYER)) {
      map.setLayoutProperty(BUILDINGS_LAYER, "visibility", tilted ? "visible" : "none");
    }
    map.easeTo({ pitch: tilted ? 60 : 0, duration: 400 });
  }, [tilted, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    if (!selected) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
        markerDraggableRef.current = null;
      }
      return;
    }

    const isDraggable = selected.label === "Din posisjon" || selected.label === "Delt posisjon";

    if (skipNextFlyRef.current) {
      skipNextFlyRef.current = false;
    } else {
      map.flyTo({ center: [selected.lon, selected.lat], zoom: 16, duration: 900 });
    }

    if (!markerRef.current || markerDraggableRef.current !== isDraggable) {
      markerRef.current?.remove();
      const element = createPinElement(isDraggable);
      const marker = new Marker({
        element,
        anchor: "bottom",
        draggable: isDraggable,
      })
        .setLngLat([selected.lon, selected.lat])
        .addTo(map);

      marker.on("dragstart", () => {
        element.style.cursor = "grabbing";
        const hint = element.querySelector("[data-pin-hint]") as HTMLElement | null;
        if (hint) hint.style.display = "none";
      });

      marker.on("dragend", () => {
        element.style.cursor = "grab";
        const lngLat = marker.getLngLat();
        skipNextFlyRef.current = true;
        onMovePinRef.current?.(lngLat.lat, lngLat.lng);
      });

      markerRef.current = marker;
      markerDraggableRef.current = isDraggable;
    } else {
      markerRef.current.setLngLat([selected.lon, selected.lat]);
    }
  }, [selected, ready]);

  const mapLayerButtons = (
    <>
      <button
        type="button"
        aria-pressed={showPropertyBorders}
        onClick={onTogglePropertyBorders}
        title="Vis eller skjul eiendomsgrenser (synlig ved zoom inn)"
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shadow-md backdrop-blur-xl transition-colors duration-600 ease-in-out sm:text-sm",
          showPropertyBorders
            ? "border-primary bg-primary text-primary-foreground"
            : isAerial
              ? "border-white/80 bg-white/80 text-foreground hover:bg-white/90"
              : "border-white/50 bg-white/45 text-foreground hover:bg-white/65",
        )}
      >
        <Grid2x2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Tomtegrenser</span>
      </button>

      <div
        className={cn(
          "inline-flex shrink-0 overflow-hidden rounded-full border shadow-md backdrop-blur-xl transition-colors duration-600 ease-in-out",
          isAerial ? "border-white/80 bg-white/80" : "border-white/50 bg-white/45",
        )}
      >
        <button
          type="button"
          onClick={() => onBasemapChange("kart")}
          className={cn(
            "rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-600 ease-in-out sm:text-sm",
            basemap === "kart"
              ? "bg-primary text-primary-foreground"
              : isAerial
                ? "bg-transparent text-foreground hover:bg-white/60"
                : "bg-transparent text-foreground hover:bg-white/45",
          )}
        >
          Kart
        </button>
        <button
          type="button"
          onClick={() => onBasemapChange("flyfoto")}
          className={cn(
            "rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-600 ease-in-out sm:text-sm",
            basemap === "flyfoto"
              ? "bg-primary text-primary-foreground"
              : isAerial
                ? "bg-transparent text-foreground hover:bg-white/60"
                : "bg-transparent text-foreground hover:bg-white/45",
          )}
        >
          Flyfoto
        </button>
      </div>
    </>
  );

  return (
    <div className="relative size-full bg-[#eef2f0]">
      <div ref={containerRef} className="size-full" />

      {/* Desktop: Alltid synlige knapper øverst til høyre */}
      <div className="hidden lg:absolute lg:top-4 lg:right-3 lg:z-10 lg:flex lg:items-center lg:gap-2">
        {mapLayerButtons}
      </div>

      {/* Mobil: Utvidbar kartlag-knapp rett under hurtigguide-knappen */}
      <div className="absolute right-3 top-[176px] z-30 flex items-center justify-end gap-2 lg:hidden">
        <div
          aria-hidden={!mobileLayersOpen}
          className={cn(
            "overflow-hidden rounded-full py-1 transition-[max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            mobileLayersOpen ? "max-w-[340px] pl-1" : "pointer-events-none max-w-0",
          )}
        >
          <div
            className={cn(
              "flex items-center gap-1.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              mobileLayersOpen ? "translate-x-0" : "translate-x-8",
            )}
          >
            {mapLayerButtons}
          </div>
        </div>

        <button
          type="button"
          aria-expanded={mobileLayersOpen}
          aria-label={mobileLayersOpen ? "Lukk kartvalg" : "Vis tomtegrenser og karttype"}
          title={mobileLayersOpen ? "Lukk kartvalg" : "Tomtegrenser og karttype"}
          onClick={() => setMobileLayersOpen((open) => !open)}
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full border shadow-md backdrop-blur-xl transition-colors duration-600 ease-in-out focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
            mobileLayersOpen
              ? "border-primary bg-primary text-primary-foreground"
              : isAerial
                ? "border-white/80 bg-white/80 text-foreground hover:bg-white/90"
                : "border-white/50 bg-white/45 text-foreground hover:bg-white/65",
          )}
        >
          {mobileLayersOpen ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Layers className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        className={cn(
          "absolute right-3 top-[232px] z-10 flex flex-col overflow-hidden rounded-full border shadow-md backdrop-blur-xl transition-colors duration-600 ease-in-out lg:top-[68px]",
          isAerial
            ? "border-white/80 bg-white/80"
            : "border-white/50 bg-white/45",
        )}
      >
        <MapButton label="Zoom inn" isAerial={isAerial} onClick={() => mapRef.current?.zoomIn()}>
          <Plus className="size-4" aria-hidden="true" />
        </MapButton>
        <MapButton label="Zoom ut" isAerial={isAerial} onClick={() => mapRef.current?.zoomOut()}>
          <Minus className="size-4" aria-hidden="true" />
        </MapButton>
        <MapButton
          label={tilted ? "Flatt kart (2D)" : "Skråblikk med 3D-bygg"}
          pressed={tilted}
          isAerial={isAerial}
          onClick={() => setTilted((current) => !current)}
        >
          <Box className="size-4" aria-hidden="true" />
        </MapButton>
      </div>

      {/* Desktop kartkreditering (på mobil vises den øverst på det frostede infokortet) */}
      <div className="pointer-events-none hidden lg:absolute lg:bottom-4 lg:left-[472px] lg:z-10 lg:flex lg:justify-start">
        <MapCreditsPill
          isAerial={isAerial}
          showPropertyBorders={showPropertyBorders}
          activeHazards={activeHazards}
          variant="desktop"
        />
      </div>
    </div>
  );
}
