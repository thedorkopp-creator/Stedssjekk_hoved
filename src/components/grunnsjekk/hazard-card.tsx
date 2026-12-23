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
    backgroundColor: "rgba(148, 155, 163, 0.55)",
    borderColor: "rgb(100, 108, 118)",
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

type KulturminneSymbolId =
  | "arkeologisk"
  | "bygning"
  | "kirke"
  | "bergkunst"
  | "fartoy"
  | "undervann"
  | "ruin"
  | "teknisk"
  | "utomhus"
  | "lok-arkeologisk"
  | "lok-bebyggelse"
  | "lok-kirkested"
  | "sikringssone";

const KULTURMINNE_SYMBOLS: { id: KulturminneSymbolId; label: string }[] = [
  { id: "arkeologisk", label: "Arkeologisk minne" },
  { id: "bygning", label: "Bygning" },
  { id: "kirke", label: "Kirke" },
  { id: "bergkunst", label: "Bergkunst" },
  { id: "fartoy", label: "Fartøy" },
  { id: "undervann", label: "Kulturminne under vann" },
  { id: "ruin", label: "Ruin (middelalder)" },
  { id: "teknisk", label: "Teknisk/Industrielt minne" },
  { id: "utomhus", label: "Utomhuselement" },
  { id: "lok-arkeologisk", label: "Arkeologisk minne (lokalitet)" },
  { id: "lok-bebyggelse", label: "Bebyggelse/infrastruktur" },
  { id: "lok-kirkested", label: "Kirkested" },
  { id: "sikringssone", label: "Sikringssone" },
];

function KulturminneSymbolIcon({ id }: { id: KulturminneSymbolId }) {
  if (id === "sikringssone") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0">
        <polyline
          points="1.5,17 7.5,8.5 13.5,17.5 22.5,6.5"
          fill="none"
          stroke="#facc15"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="1.5,17 7.5,8.5 13.5,17.5 22.5,6.5"
          fill="none"
          stroke="#111827"
          strokeWidth="3.2"
          strokeDasharray="3.8 5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  const isLokalitet = id.startsWith("lok-");

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0">
      {isLokalitet ? (
        <rect x="2" y="2" width="20" height="20" rx="2.5" fill="#174473" />
      ) : (
        <path
          d="M5.6 2.5 C5.8 1.7 6.4 1.3 7.3 1.3 L16.7 1.3 C17.6 1.3 18.2 1.7 18.4 2.5 L21.5 20.5 C21.7 21.6 21 22.5 19.9 22.5 L4.1 22.5 C3 22.5 2.3 21.6 2.5 20.5 Z"
          fill="#9c1483"
        />
      )}

      {(id === "arkeologisk" || id === "lok-arkeologisk") && (
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9.5 6.2 V18.5" />
          <path d="M9.5 6.4 L15.2 9.8 L9.5 12.8" />
          <path d="M10.8 12.2 L15.6 18.3" />
        </g>
      )}

      {id === "bygning" && (
        <path
          d="M6.8 12.2 L12 7.5 L17.2 12.2 V17.8 H6.8 Z"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      )}

      {(id === "kirke" || id === "lok-kirkested") && (
        <g fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round">
          <path d="M12 5.4 V13.6" />
          <path d="M8.8 8.4 H15.2" />
          <path d="M12 13.6 L8.6 18.6" />
          <path d="M12 13.6 L15.4 18.6" />
        </g>
      )}

      {id === "bergkunst" && (
        <path
          d="M12.3 12.2 C12.3 11.3 11.5 10.7 10.7 10.9 C9.6 11.2 9.2 12.5 9.8 13.5 C10.6 14.8 12.5 15 13.7 14 C15.3 12.7 15.3 10.2 13.8 8.8 C11.9 7.1 8.8 7.5 7.4 9.7 C5.8 12.2 6.7 15.7 9.4 17.1 C12.2 18.5 15.7 17.4 17.1 14.6"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}

      {id === "fartoy" && (
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 6.5 V12.5" />
          <path d="M7.2 12.5 H16.8 C16.4 16 14.4 17.8 12 17.8 C9.6 17.8 7.6 16 7.2 12.5 Z" />
        </g>
      )}

      {id === "undervann" && (
        <g fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round">
          <path d="M6.2 10.6 Q9.1 8.4 12 10.6 T17.8 10.6" />
          <circle cx="12" cy="15.2" r="2.1" />
        </g>
      )}

      {id === "ruin" && (
        <path
          d="M7.2 17.6 V11.4 C7.2 8.9 9.1 7.4 11.4 7.4 H12.2 V13.4 H14.4 V10.8 H16.8 V17.6 Z"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}

      {id === "teknisk" && (
        <g fill="none" stroke="#ffffff" strokeWidth="1.65" strokeLinejoin="round">
          <polygon points="12,5.6 13.8,8.9 17.5,8.9 15.6,12.1 17.5,15.3 13.8,15.3 12,18.6 10.2,15.3 6.5,15.3 8.4,12.1 6.5,8.9 10.2,8.9" />
          <circle cx="12" cy="12.1" r="2.1" />
        </g>
      )}

      {id === "utomhus" && (
        <g fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round">
          <circle cx="12" cy="9.5" r="2.2" />
          <path d="M7.2 15.8 H16.8" />
        </g>
      )}

      {id === "lok-bebyggelse" && (
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6.2 12.4 L9.8 9 L13.4 12.4 V16.8 H6.2 Z" />
          <path d="M15.2 6.8 V11.2" />
          <circle cx="15.8" cy="14.8" r="2.1" />
        </g>
      )}
    </svg>
  );
}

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
          <ul className="mt-2.5 space-y-1.5 text-sm">
            {KULTURMINNE_SYMBOLS.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5"
              >
                <KulturminneSymbolIcon id={item.id} />
                <span className="leading-snug text-foreground">{item.label}</span>
              </li>
            ))}
          </ul>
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
