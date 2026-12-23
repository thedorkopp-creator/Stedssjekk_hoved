import type { CSSProperties } from "react";

import type { Hazard, SwatchStyle } from "@/lib/hazards";
import { cn } from "@/lib/utils";

const SWATCH_STYLES: Record<SwatchStyle, CSSProperties> = {
  none: {
    backgroundColor: "transparent",
    borderColor: "rgb(148, 163, 184)",
    borderStyle: "dashed",
  },
  "kvikkleire-gra": {
    backgroundColor: "rgba(100, 116, 139, 0.25)",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(100, 116, 139, 0.45) 0 2px, transparent 2px 6px)",
    borderColor: "rgb(100, 116, 139)",
  },
  "kvikkleire-gronn": {
    backgroundColor: "rgba(34, 197, 94, 0.3)",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(22, 163, 74, 0.5) 0 2px, transparent 2px 6px)",
    borderColor: "rgb(22, 163, 74)",
  },
  "kvikkleire-gul": {
    backgroundColor: "rgba(250, 204, 21, 0.45)",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(234, 179, 8, 0.55) 0 2px, transparent 2px 6px)",
    borderColor: "rgb(202, 138, 4)",
  },
  "kvikkleire-rod": {
    backgroundColor: "rgba(239, 68, 68, 0.4)",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(220, 38, 38, 0.55) 0 2px, transparent 2px 6px)",
    borderColor: "rgb(220, 38, 38)",
  },
  "flom-lilla": {
    backgroundColor: "rgba(139, 92, 246, 0.32)",
    backgroundImage:
      "repeating-linear-gradient(-45deg, rgba(109, 40, 217, 0.55) 0 2px, transparent 2px 6px)",
    borderColor: "rgb(109, 40, 217)",
  },
  "radon-gul": {
    backgroundColor: "rgba(254, 240, 138, 0.85)",
    borderColor: "rgb(202, 138, 4)",
  },
  "radon-gra": {
    backgroundColor: "rgba(148, 163, 184, 0.45)",
    borderColor: "rgb(100, 116, 139)",
  },
  "radon-rosa": {
    backgroundColor: "rgba(244, 114, 182, 0.5)",
    borderColor: "rgb(219, 39, 119)",
  },
  "radon-lilla": {
    backgroundColor: "rgba(168, 85, 247, 0.6)",
    borderColor: "rgb(126, 34, 206)",
  },
  "steinsprang-gul": {
    backgroundColor: "rgba(148, 163, 184, 0.38)",
    borderColor: "rgb(100, 116, 139)",
  },
  "steinsprang-oransje": {
    backgroundColor: "rgba(71, 85, 105, 0.55)",
    borderColor: "rgb(51, 65, 85)",
  },
  "kulturminner-rod": {
    backgroundColor: "rgba(220, 38, 38, 0.14)",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(220, 38, 38, 0.65) 0 1.5px, transparent 1.5px 5px)",
    borderColor: "rgb(220, 38, 38)",
  },
  "kulturminner-lilla": {
    backgroundColor: "rgba(192, 38, 211, 0.35)",
    borderColor: "rgb(162, 28, 175)",
  },
  "ra-kulturminne-rod": {
    backgroundColor: "rgba(255, 80, 80, 0.65)",
    borderColor: "rgb(185, 28, 28)",
  },
  "ra-sikringssone-oransje": {
    backgroundColor: "rgba(255, 185, 70, 0.7)",
    borderColor: "rgb(202, 138, 4)",
  },
  "ra-listefort-gul": {
    backgroundColor: "rgba(255, 245, 90, 0.8)",
    borderColor: "rgb(180, 150, 10)",
  },
  "ra-uavklart-bla": {
    backgroundColor: "rgba(110, 135, 255, 0.65)",
    borderColor: "rgb(67, 56, 202)",
  },
  "ra-utenvern-turkis": {
    backgroundColor: "rgba(100, 215, 240, 0.65)",
    borderColor: "rgb(2, 132, 199)",
  },
  "forurensning-gra": {
    backgroundColor: "rgba(75, 80, 85, 0.78)",
    borderColor: "rgb(40, 45, 50)",
  },
  "forurensning-gul": {
    backgroundColor: "rgba(250, 245, 115, 0.85)",
    borderColor: "rgb(185, 165, 20)",
  },
  "forurensning-oransje": {
    backgroundColor: "rgba(249, 135, 55, 0.72)",
    borderColor: "rgb(217, 119, 6)",
  },
  "forurensning-rod": {
    backgroundColor: "rgba(239, 75, 75, 0.72)",
    borderColor: "rgb(185, 28, 28)",
  },
  "forurensning-lilla": {
    backgroundColor: "rgba(230, 160, 240, 0.75)",
    borderColor: "rgb(168, 85, 247)",
  },
  "terreng-gronn": {
    backgroundColor: "rgba(74, 222, 128, 0.45)",
    borderColor: "rgb(22, 163, 74)",
  },
  "terreng-gul": {
    backgroundColor: "rgba(250, 204, 21, 0.55)",
    borderColor: "rgb(202, 138, 4)",
  },
  "terreng-rod": {
    backgroundColor: "rgba(239, 68, 68, 0.5)",
    borderColor: "rgb(220, 38, 38)",
  },
  "stoy-gronn": {
    backgroundColor: "rgba(74, 222, 128, 0.55)",
    borderColor: "rgb(22, 163, 74)",
  },
  "stoy-gul": {
    backgroundColor: "rgba(250, 204, 21, 0.65)",
    borderColor: "rgb(202, 138, 4)",
  },
  "stoy-oransje": {
    backgroundColor: "rgba(249, 115, 22, 0.65)",
    borderColor: "rgb(234, 88, 12)",
  },
  "stoy-rod": {
    backgroundColor: "rgba(239, 68, 68, 0.65)",
    borderColor: "rgb(220, 38, 38)",
  },
  "stoy-lilla": {
    backgroundColor: "rgba(168, 85, 247, 0.65)",
    borderColor: "rgb(126, 34, 206)",
  },
};

function LegendSwatch({ swatch }: { swatch: SwatchStyle }) {
  return (
    <span
      aria-hidden="true"
      style={SWATCH_STYLES[swatch]}
      className={cn("mt-0.5 size-4 shrink-0 rounded-[4px] border")}
    />
  );
}

const KULTURMINNE_ICON_LEGEND_URL =
  "https://kart.ra.no/wms/kulturminner2?service=WMS&version=1.1.1&request=GetLegendGraphic&layer=Kulturminner&format=image/png";

interface HazardCardProps {
  hazard: Hazard;
}

export function HazardCard({ hazard }: HazardCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold leading-snug">{hazard.title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{hazard.summary}</p>
        </div>
        <span className="shrink-0 rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {hazard.source}
        </span>
      </div>

      <ul className="mt-4 space-y-2 border-t border-border pt-3.5 text-sm">
        {hazard.legend.map((item) => (
          <li key={item.label} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5">
            <LegendSwatch swatch={item.swatch} />
            <span className="leading-snug text-foreground">
              <span className="font-semibold">{item.label}:</span>{" "}
              <span className="text-muted-foreground">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>

      {hazard.id === "kulturminner_ra" && (
        <div className="mt-3.5 border-t border-border pt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Ikoner på kartet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Ikonet viser hva slags kulturminne det er:
          </p>
          <div className="mt-2 overflow-hidden rounded-xl border border-border/70 bg-white px-2.5 pt-2">
            <img
              src={KULTURMINNE_ICON_LEGEND_URL}
              alt="Kartikoner fra Riksantikvaren"
              loading="lazy"
              className="mb-[-96px] max-w-full object-contain object-top"
            />
          </div>
        </div>
      )}

      <div className="mt-4 rounded-xl border border-border bg-secondary px-3.5 py-3 text-sm leading-relaxed">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Kort fortalt</p>
        <p className="mt-1 text-foreground">{hazard.buyerAdvice}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>
          Kilde:{" "}
          {hazard.attributionUrl ? (
            <a
              href={hazard.attributionUrl}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-foreground"
            >
              {hazard.attributionText}
            </a>
          ) : (
            hazard.attributionText
          )}
        </span>
        <span>Lisens: {hazard.licenseText}</span>
      </div>
    </article>
  );
}
