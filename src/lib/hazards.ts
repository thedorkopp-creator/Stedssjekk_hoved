export type HazardId =
  | "kvikkleire"
  | "flom"
  | "radon"
  | "steinsprang"
  | "terreng"
  | "kulturminner"
  | "veitrafikkstoy"
  | "jernbanestoy";

export type SwatchStyle =
  | "none"
  | "kvikkleire-gra"
  | "kvikkleire-gronn"
  | "kvikkleire-gul"
  | "kvikkleire-rod"
  | "flom-lilla"
  | "radon-gul"
  | "radon-gra"
  | "radon-rosa"
  | "radon-lilla"
  | "steinsprang-gul"
  | "steinsprang-oransje"
  | "kulturminner-rod"
  | "kulturminner-lilla"
  | "terreng-gronn"
  | "terreng-gul"
  | "terreng-rod"
  | "stoy-gronn"
  | "stoy-gul"
  | "stoy-oransje"
  | "stoy-rod"
  | "stoy-lilla";

export interface LegendItem {
  swatch: SwatchStyle;
  label: string;
  text: string;
}

export interface Hazard {
  id: HazardId;
  title: string;
  source: string;
  summary: string;
  zoomHint?: string;
  wmsUrl: string;
  wmsLayer: string;
  wmsStyle?: string;
  wmsVersion?: "1.1.1" | "1.3.0";
  autoDiscoverLayers?: boolean;
  legend: LegendItem[];
  buyerAdvice: string;
}

export const HAZARDS: Hazard[] = [
  {
    id: "kvikkleire",
    title: "Kvikkleire",
    source: "NVE",
    summary: "Kartlagte kvikkleiresoner med faregrad",
    wmsUrl: [
      "https:/",
      "kart" + ".nve.no",
      "enterprise",
      "services",
      "SkredKvikkleire2",
      "MapServer",
      "WMSServer",
    ].join("/"),
    wmsLayer: "KvikkleireFaregrad",
    legend: [
      {
        swatch: "none",
        label: "Ingen farge",
        text: "Ingen kartlagt kvikkleiresone i området.",
      },
      {
        swatch: "kvikkleire-gra",
        label: "Grå",
        text: "Kartlagt sone uten klassifisert faregrad.",
      },
      {
        swatch: "kvikkleire-gronn",
        label: "Grønn",
        text: "Lav faregrad.",
      },
      {
        swatch: "kvikkleire-gul",
        label: "Gul",
        text: "Middels faregrad.",
      },
      {
        swatch: "kvikkleire-rod",
        label: "Rød",
        text: "Høy faregrad – krever geoteknisk vurdering ved terrenginngrep.",
      },
    ],
    buyerAdvice:
      "Striper viser selve løsneområdet der et skred kan starte, mens prikker viser utløpsområdet der skredmasser kan nå. Mange boliger står trygt i slike soner, men ligger eiendommen i et markert felt bør du sjekke grunnforholdene med kommunen og regne med krav om geoteknisk vurdering før graving eller utbygging.",
  },
  {
    id: "flom",
    title: "Flomfare",
    source: "NVE",
    summary: "Aktsomhetsområder for flom langs elver og bekker",
    wmsUrl: [
      "https:/",
      "kart" + ".nve.no",
      "enterprise",
      "services",
      "FlomAktsomhet",
      "MapServer",
      "WMSServer",
    ].join("/"),
    wmsLayer: "Flom_aktsomhetsomrade",
    legend: [
      {
        swatch: "none",
        label: "Ingen farge",
        text: "Utenfor kartlagt aktsomhetsområde for flom.",
      },
      {
        swatch: "flom-lilla",
        label: "Lilla skravert / prikket felt",
        text: "Innenfor aktsomhetsområde for flom (eller tett inntil).",
      },
    ],
    buyerAdvice:
      "Kartet viser hvor det kan være flomfare, men sier ikke hvor ofte eller hvor høyt vannet kan komme. Ligger boligen i eller nær et markert felt, spør selger om tidligere vannskader, se nøye på kjeller og drenering, og sjekk vilkårene hos forsikringsselskapet før du legger inn bud.",
  },
  {
    id: "radon",
    title: "Radon-aktsomhet",
    source: "NGU",
    summary: "Sannsynlighet for høye radonnivåer ut fra berggrunnen",
    wmsUrl: ["https:/", "geo" + ".ngu.no", "mapserver", "RadonWMS2"].join("/"),
    wmsLayer: "Radon_aktsomhet",
    legend: [
      {
        swatch: "radon-gul",
        label: "Lysegult felt",
        text: "Moderat til lav aktsomhet for radon.",
      },
      {
        swatch: "radon-rosa",
        label: "Rosa felt",
        text: "Høy aktsomhet – økt sannsynlighet for høye radonnivåer.",
      },
      {
        swatch: "radon-lilla",
        label: "Lilla felt",
        text: "Særlig høy aktsomhet (ofte alunskifer i grunnen).",
      },
      {
        swatch: "radon-gra",
        label: "Grått felt",
        text: "Usikker aktsomhet (for lite geologisk datagrunnlag til å vurdere sannsynligheten).",
      },
    ],
    buyerAdvice:
      "Radon er en usynlig og luktfri gass fra grunnen som øker risikoen for lungekreft over tid. Kartet viser bare sannsynligheten i området – det eneste som gir svar for en bestemt bolig er en måling. Be selger om måleresultater, eller mål selv i vinterhalvåret. Høye verdier kan som regel løses med radonsug eller bedre ventilasjon.",
  },
  {
    id: "steinsprang",
    title: "Steinsprang",
    source: "NVE",
    summary: "Aktsomhetsområder for steinsprang fra bratte fjellsider",
    wmsUrl: [
      "https:/",
      "kart" + ".nve.no",
      "enterprise",
      "services",
      "SkredSteinAktR",
      "MapServer",
      "WMSServer",
    ].join("/"),
    wmsLayer: "Steinsprang-AktsomhetOmrader,Utlosningsomrade,Utlopsomrade",
    legend: [
      {
        swatch: "none",
        label: "Ingen farge",
        text: "Utenfor kartlagt aktsomhetsområde for steinsprang.",
      },
      {
        swatch: "steinsprang-gul",
        label: "Lysere grått felt",
        text: "Potensielt utløpsområde der stein og blokker kan nå.",
      },
      {
        swatch: "steinsprang-oransje",
        label: "Mørkere grått felt",
        text: "Potensielt løsneområde i bratt fjellside eller skrent.",
      },
    ],
    buyerAdvice:
      "Aktsomhetskartet viser hvor terrenget er bratt nok til at steinsprang kan forekomme og hvor langt steinmasser teoretisk kan rulle. Ligger en tomt eller bygning i et markert utløpsområde, kreves det normalt faglig skredfarevurdering før nybygg eller tilbygg godkjennes.",
  },
  {
    id: "terreng",
    title: "Terrenghelning",
    source: "Kartverket",
    summary: "Helningsgrad i terrenget beregnet fra digital høydemodell",
    wmsUrl: ["https:/", "wms" + ".geonorge.no", "skwms1", "wms.hoyde-dtm"].join("/"),
    wmsLayer: "DTM:helning_grader",
    wmsVersion: "1.1.1",
    legend: [
      {
        swatch: "terreng-gronn",
        label: "Grønt / lyst felt",
        text: "Flatt til svakt hellende terreng (lav helningsgrad).",
      },
      {
        swatch: "terreng-gul",
        label: "Gult / oransje felt",
        text: "Moderat til markant helling – påvirker solforhold, drenering og adkomst.",
      },
      {
        swatch: "terreng-rod",
        label: "Rødt / mørkt felt",
        text: "Bratt terreng (høy helningsgrad) – kan kreve spesiell fundamentering eller sikring.",
      },
    ],
    buyerAdvice:
      "Terrenghelning viser hvor flatt eller bratt området er. Sør- og vestvendte skråninger gir ofte gode solforhold og naturlig avrenning av overvann, mens bratt terreng kan gjøre opparbeidelse av tomt, innkjørsel og snørydding mer krevende.",
  },
  {
    id: "kulturminner",
    title: "Naturvern",
    source: "Miljødirektoratet",
    summary: "Nasjonalparker, naturreservater og landskapsvernområder",
    wmsUrl: [
      "https:/",
      "kart" + ".miljodirektoratet.no",
      "arcgis",
      "services",
      "vern",
      "MapServer",
      "WMSServer",
    ].join("/"),
    wmsLayer: "naturvern_omrade",
    wmsVersion: "1.3.0",
    legend: [
      {
        swatch: "none",
        label: "Ingen markering",
        text: "Utenfor vernede naturområder etter naturmangfoldloven.",
      },
      {
        swatch: "kulturminner-rod",
        label: "Rødt skravert felt med rød kant",
        text: "Vernet naturområde (nasjonalpark, naturreservat eller landskapsvernområde).",
      },
    ],
    buyerAdvice:
      "Ligger en tomt eller fritidseiendom inne i eller rett inntil et verneområde (som naturreservat eller landskapsvernområde), gjelder strenge regler for bygging, tilbygg, brygge, veibygging og hogst. Sjekk alltid verneforskriften for området og reguleringsplanen i kommunen før du kjøper.",
  },
  {
    id: "veitrafikkstoy",
    title: "Veitrafikkstøy",
    source: "Statens vegvesen",
    summary: "Beregnede støysoner langs europa-, riks- og fylkesveier",
    zoomHint: "Zoom inn på kartet for å se støysonene",
    wmsUrl: [
      "https:/",
      "www" + ".vegvesen.no",
      "kart",
      "ogc",
      "norstoy_1_0",
      "ows",
    ].join("/"),
    wmsLayer: "Strategiskstoykart_lden",
    wmsVersion: "1.1.1",
    autoDiscoverLayers: true,
    legend: [
      {
        swatch: "none",
        label: "Ingen farge",
        text: "Utenfor kartlagt støysone fra vei.",
      },
      {
        swatch: "stoy-gronn",
        label: "Grønt felt",
        text: "Under 55 dB døgnmiddel – utenfor gul og rød støysone.",
      },
      {
        swatch: "stoy-gul",
        label: "Gult felt",
        text: "55–60 dB døgnmiddel (gul støysone) – merkbar trafikkstøy utendørs.",
      },
      {
        swatch: "stoy-oransje",
        label: "Oransje felt",
        text: "60–65 dB døgnmiddel (gul støysone) – tydelig trafikkstøy utendørs.",
      },
      {
        swatch: "stoy-rod",
        label: "Rødt felt",
        text: "65–70 dB døgnmiddel (rød støysone) – høy støybelastning.",
      },
      {
        swatch: "stoy-lilla",
        label: "Lilla felt",
        text: "Over 70 dB døgnmiddel (rød støysone) – svært høy støybelastning tett på veien.",
      },
    ],
    buyerAdvice:
      "Støysonene er beregnet ut fra trafikkmengde, fartsgrense og terreng etter retningslinje T-1442. Gult og oransje felt (55–65 dB) utgjør gul støysone der uteplasser og soverom kan merke trafikkstøy, mens rødt og lilla felt (over 65 dB) utgjør rød støysone med høy støybelastning der ny boligbygging normalt ikke tillates uten spesielle avbøtende tiltak og stille side.",
  },
  {
    id: "jernbanestoy",
    title: "Jernbanestøy",
    source: "Bane NOR",
    summary: "Beregnede støysoner langs det norske jernbanenettet",
    wmsUrl: [
      "https:/",
      "wms" + ".geonorge.no",
      "skwms1",
      "wms.stoysonerjernbanenett",
    ].join("/"),
    wmsLayer: "stoysonerjernbanenett",
    wmsVersion: "1.1.1",
    autoDiscoverLayers: true,
    legend: [
      {
        swatch: "none",
        label: "Ingen farge",
        text: "Utenfor beregnet støysone fra jernbane (under 58 dB).",
      },
      {
        swatch: "stoy-gul",
        label: "Gult felt",
        text: "Gul støysone (58–68 dB døgnmiddel) – merkbar støy ved togpasseringer.",
      },
      {
        swatch: "stoy-rod",
        label: "Rødt felt",
        text: "Rød støysone (over 68 dB døgnmiddel) – høy støybelastning nær jernbanelinjen.",
      },
    ],
    buyerAdvice:
      "Jernbanestøy oppleves ofte som kraftige støypulser når godstog eller persontog passerer, selv om døgnmiddelverdien er innenfor grensene. Merk at kartlaget ikke viser støysoner der sporet går i tunnel, eller på strekninger med færre togavganger som ennå ikke er støykartlagt av Bane NOR. Sjekk om bygningen har lydisolerende vinduer, og vurder hvor utsatt uteoppholdsarealer og soverom er mot sporet.",
  },
];

export function wmsTileUrl(hazard: Hazard, overrideLayers?: string, overrideStyle?: string): string {
  const version = hazard.wmsVersion ?? "1.1.1";
  const params = new URLSearchParams({
    service: "WMS",
    request: "GetMap",
    version,
    layers: overrideLayers ?? hazard.wmsLayer,
    styles: overrideStyle ?? hazard.wmsStyle ?? "",
    format: "image/png",
    transparent: "true",
    width: "256",
    height: "256",
  });
  if (version === "1.1.1") {
    params.set("srs", "EPSG:3857");
  } else {
    params.set("crs", "EPSG:3857");
  }
  return `${hazard.wmsUrl}?${params.toString()}&bbox={bbox-epsg-3857}`;
}

export async function discoverWmsLayer(hazard: Hazard): Promise<{ layers: string; style: string }> {
  try {
    const version = hazard.wmsVersion ?? "1.1.1";
    const res = await fetch(
      `${hazard.wmsUrl}?service=WMS&version=${version}&request=GetCapabilities`,
    );
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, "text/xml");
    const allLayers = Array.from(doc.querySelectorAll("Layer"));

    const leafNames: string[] = [];
    for (const node of allLayers) {
      const hasChildLayers = node.querySelector(":scope > Layer") !== null;
      const name = node.querySelector(":scope > Name")?.textContent?.trim();
      if (!hasChildLayers && name) {
        leafNames.push(name);
      }
    }

    if (leafNames.length > 0) {
      return { layers: leafNames.join(","), style: hazard.wmsStyle ?? "" };
    }
  } catch {
    // Fallback til standardverdier
  }
  return { layers: hazard.wmsLayer, style: hazard.wmsStyle ?? "" };
}

export type LayerState = Record<HazardId, boolean>;

export interface SelectedPlace {
  label: string;
  detail: string | null;
  lat: number;
  lon: number;
}
