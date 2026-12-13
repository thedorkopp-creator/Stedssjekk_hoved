import "maplibre-gl/dist/maplibre-gl.css";

import { Box, Grid2x2, Minus, Plus } from "lucide-react";
import {
  AttributionControl,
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

type Basemap = "kart" | "flyfoto";

interface HazardMapProps {
  layers: LayerState;
  selected: SelectedPlace | null;
}

function MapButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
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
        "flex size-11 items-center justify-center border-b border-border transition-colors last:border-b-0 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
        pressed
          ? "bg-primary text-primary-foreground"
          : "bg-card text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

export default function HazardMap({ layers, selected }: HazardMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [basemap, setBasemap] = useState<Basemap>("kart");
  const [showPropertyBorders, setShowPropertyBorders] = useState(false);
  const [tilted, setTilted] = useState(false);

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

    map.addControl(
      new AttributionControl({
        compact: false,
        customAttribution: "Eiendom © Kartverket",
      }),
      "bottom-left",
    );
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
        attribution: "Flyfoto © Esri, Maxar",
      });
      map.addLayer({
        id: AERIAL_LAYER,
        type: "raster",
        source: AERIAL_LAYER,
        layout: { visibility: "none" },
      });

      for (const hazard of HAZARDS) {
        map.addSource(hazard.id, {
          type: "raster",
          tiles: [wmsTileUrl(hazard)],
          tileSize: 256,
        });
        map.addLayer({
          id: hazard.id,
          type: "raster",
          source: hazard.id,
          layout: { visibility: "none" },
          paint: { "raster-opacity": 0.65 },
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
    });
    return () => {
      container.removeEventListener("wheel", handleCustomWheel, { capture: true });
      markerRef.current = null;
      mapRef.current = null;
      setReady(false);
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const hazard of HAZARDS) {
      map.setLayoutProperty(hazard.id, "visibility", layers[hazard.id] ? "visible" : "none");
    }
  }, [layers, ready]);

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
    const isAerial = basemap === "flyfoto";
    map.setLayoutProperty(AERIAL_LAYER, "visibility", isAerial ? "visible" : "none");

    const opacity = isAerial ? 0.9 : 0.65;
    for (const hazard of HAZARDS) {
      map.setPaintProperty(hazard.id, "raster-opacity", opacity);
    }
  }, [basemap, ready]);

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
      }
      return;
    }

    map.flyTo({ center: [selected.lon, selected.lat], zoom: 16, duration: 900 });

    if (!markerRef.current) {
      markerRef.current = new Marker({ color: "#0f4c3a" })
        .setLngLat([selected.lon, selected.lat])
        .addTo(map);
    } else {
      markerRef.current.setLngLat([selected.lon, selected.lat]);
    }
  }, [selected, ready]);

  return (
    <div className="relative size-full [&_.maplibregl-ctrl-bottom-left]:bottom-1 [&_.maplibregl-ctrl-bottom-left]:left-1.5 [&_.maplibregl-ctrl-attrib]:m-0 [&_.maplibregl-ctrl-attrib]:rounded [&_.maplibregl-ctrl-attrib]:bg-background/85 [&_.maplibregl-ctrl-attrib]:px-1.5 [&_.maplibregl-ctrl-attrib]:py-0.5 [&_.maplibregl-ctrl-attrib]:text-[9.5px] [&_.maplibregl-ctrl-attrib]:leading-none [&_.maplibregl-ctrl-attrib]:whitespace-nowrap">
      <div ref={containerRef} className="size-full" />

      <div className="absolute right-3 top-20 z-10 flex items-center gap-2 lg:top-5">
        <button
          type="button"
          aria-pressed={showPropertyBorders}
          onClick={() => setShowPropertyBorders((current) => !current)}
          title="Vis eller skjul eiendomsgrenser (synlig ved zoom inn)"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold shadow-md transition-colors sm:text-sm",
            showPropertyBorders
              ? "bg-primary text-primary-foreground"
              : "bg-card text-foreground hover:bg-secondary",
          )}
        >
          <Grid2x2 className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Tomtegrenser</span>
        </button>

        <div className="inline-flex overflow-hidden rounded-lg border border-border bg-card shadow-md">
          <button
            type="button"
            onClick={() => setBasemap("kart")}
            className={cn(
              "px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
              basemap === "kart"
                ? "bg-primary text-primary-foreground"
                : "bg-card text-foreground hover:bg-secondary",
            )}
          >
            Kart
          </button>
          <button
            type="button"
            onClick={() => setBasemap("flyfoto")}
            className={cn(
              "border-l border-border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
              basemap === "flyfoto"
                ? "bg-primary text-primary-foreground"
                : "bg-card text-foreground hover:bg-secondary",
            )}
          >
            Flyfoto
          </button>
        </div>
      </div>

      <div className="absolute right-3 top-34 z-10 flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-md lg:top-18">
        <MapButton label="Zoom inn" onClick={() => mapRef.current?.zoomIn()}>
          <Plus className="size-4" aria-hidden="true" />
        </MapButton>
        <MapButton label="Zoom ut" onClick={() => mapRef.current?.zoomOut()}>
          <Minus className="size-4" aria-hidden="true" />
        </MapButton>
        <MapButton
          label={tilted ? "Flatt kart (2D)" : "Skråblikk med 3D-bygg"}
          pressed={tilted}
          onClick={() => setTilted((current) => !current)}
        >
          <Box className="size-4" aria-hidden="true" />
        </MapButton>
      </div>
    </div>
  );
}
