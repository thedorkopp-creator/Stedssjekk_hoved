export type HazardId =
  | "kvikkleire"
  | "flom"
  | "radon"
  | "steinsprang"
  | "terreng"
  | "kulturminner"
  | "kulturminner_ra"
  | "grunnforurensning"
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
  | "ra-kulturminne-rod"
  | "ra-sikringssone-oransje"
  | "ra-listefort-gul"
  | "ra-uavklart-bla"
  | "ra-utenvern-turkis"
  | "forurensning-gra"
  | "forurensning-gul"
  | "forurensning-oransje"
  | "forurensning-rod"
  | "forurensning-lilla"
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
  attributionText: string;
  attributionUrl?: string;
  licenseText: string;
  summary: string;
  zoomHint?: string;
  wmsUrl: string;
  wmsLayer: string;
  wmsStyle?: string;
  wmsVersion?: "1.1.1" | "1.3.0";
  wmsTileSize?: number;
  wmsDpi?: number;
  wmsExtraParams?: Record<string, string>;
  autoDiscoverLayers?: boolean;
  legendGraphicUrls?: string[];
  legend: LegendItem[];
  buyerAdvice: string;
}

export const HAZARDS: Hazard[] = [
  {
    id: "kvikkleire",
    title: "Kvikkleire",
    source: "NVE",
    attributionText: "Kvikkleire © NVE",
    attributionUrl: "https://www.nve.no/flaum-og-skred/kartlegging/kvikkleire/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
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
      "Striper viser selve løsneområdet der et skred kan starte, mens prikker viser utløpsområdet der skredmasser kan nå. Mange bygninger står trygt i slike soner, men ligger eiendommen i et markert felt bør grunnforholdene sjekkes med kommunen, og det kreves normalt geoteknisk vurdering før graving eller utbygging.",
  },
  {
    id: "flom",
    title: "Flomfare",
    source: "NVE",
    attributionText: "Flomfare © NVE",
    attributionUrl: "https://www.nve.no/flaum-og-skred/kartlegging/flaum/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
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
      "Kartet viser hvor det kan være flomfare, men sier ikke hvor ofte eller hvor høyt vannet kan komme. Ligger eiendommen i eller nær et markert felt, er det lurt å undersøke tidligere vannstander, sjekke kjeller og drenering nøye, og avklare vilkår med forsikringsselskapet.",
  },
  {
    id: "radon",
    title: "Radon-aktsomhet",
    source: "NGU",
    attributionText: "Radon © NGU",
    attributionUrl: "https://www.ngu.no/emne/radon",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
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
        text: "Usikker aktsomhet (for lite geologisk datagrunlag til å vurdere sannsynligheten).",
      },
    ],
    buyerAdvice:
      "Radon er en usynlig og luktfri gass fra grunnen som øker risikoen for lungekreft over tid. Kartet viser bare sannsynligheten i området – det eneste som gir svar for en bestemt bygning er en fysisk måling i vinterhalvåret. Høye verdier kan som regel løses med radonsug eller bedre ventilasjon.",
  },
  {
    id: "steinsprang",
    title: "Steinsprang",
    source: "NVE",
    attributionText: "Steinsprang © NVE",
    attributionUrl: "https://www.nve.no/flaum-og-skred/kartlegging/skred/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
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
    attributionText: "Terreng © Kartverket",
    attributionUrl: "https://www.kartverket.no/",
    licenseText: "Creative Commons Navngivelse 4.0 (CC BY 4.0)",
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
    attributionText: "Naturvern © Miljødirektoratet",
    attributionUrl: "https://naturbase.no/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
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
      "Ligger en eiendom inne i eller rett inntil et verneområde (som naturreservat eller landskapsvernområde), gjelder strenge regler for bygging, tilbygg, brygge, veibygging, ferdsel og hogst. Sjekk alltid verneforskriften for området og reguleringsplanen i kommunen før tiltak planlegges.",
  },
  {
    id: "kulturminner_ra",
    title: "Kulturminner",
    source: "Riksantikvaren",
    attributionText: "Kulturminner © Riksantikvaren",
    attributionUrl: "https://www.kulturminnesok.no/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
    summary: "Freda kulturminner, verneverdige miljøer og sikringssoner",
    zoomHint: "Zoom inn på kartet for å se enkeltminner og sikringssoner",
    wmsUrl: ["https:/", "kart" + ".ra.no", "wms", "kulturminner2"].join("/"),
    wmsLayer: "Kulturminner",
    wmsVersion: "1.1.1",
    wmsTileSize: 512,
    wmsDpi: 180,
    legend: [
      {
        swatch: "none",
        label: "Ingen markering",
        text: "Ingen registrerte kulturminner i området.",
      },
      {
        swatch: "ra-utenvern-turkis",
        label: "Lyseblått felt (Uten vern)",
        text: "Registrert i databasen for historisk oversikt, men har ikke formelt vern.",
      },
      {
        swatch: "ra-uavklart-bla",
        label: "Mørkeblått felt (Uavklart)",
        text: "Registrert kulturminne der vernestatus ennå ikke er endelig avklart.",
      },
      {
        swatch: "ra-listefort-gul",
        label: "Gult felt (Listeført)",
        text: "Vurdert som verneverdig av kommunen eller fylket – kan gi begrensninger i byggesaker.",
      },
      {
        swatch: "ra-sikringssone-oransje",
        label: "Oransje felt (Verneverdig)",
        text: "Vernet etter plan- og bygningsloven – strenge føringer for fasade, vinduer og utbygging.",
      },
      {
        swatch: "ra-kulturminne-rod",
        label: "Rødt felt (Fredet)",
        text: "Strengest vern – lovfestet fredet etter kulturminneloven. Krever dispensasjon før graving, påbygg eller endringer.",
      },
    ],
    buyerAdvice:
      "Symbolene på kartet viser hva slags kulturminne det er (for eksempel bygning, kirke, arkeologisk minne eller ruin), mens fargen på feltet viser hvor strengt vernet er. Ligger en eiendom eller et område i et rødt, oransje eller gult felt, bør reguleringsplanen sjekkes før graving, drenering eller utvendige endringer. Detaljer for hvert enkelt minne kan slås opp i Kulturminnesøk.",
  },
  {
    id: "grunnforurensning",
    title: "Grunnforurensning",
    source: "Miljødirektoratet",
    attributionText: "Grunnforurensning © Miljødirektoratet",
    attributionUrl: "https://grunnforurensning.miljodirektoratet.no/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
    summary: "Registrerte lokaliteter med forurenset grunn eller mistanke om forurensning",
    zoomHint: "Zoom inn på kartet for å se lokaliteter med grunnforurensning",
    wmsUrl: [
      "https:/",
      "kart3" + ".miljodirektoratet.no",
      "arcgis",
      "services",
      "grunnforurensning",
      "MapServer",
      "WMSServer",
    ].join("/"),
    wmsLayer: "forurenset_omraade_pkt,forurenset_omraade,forurenset_omraade_tilstand",
    wmsVersion: "1.1.1",
    wmsTileSize: 512,
    legend: [
      {
        swatch: "none",
        label: "Ingen markering",
        text: "Ingen registrert grunnforurensning i Miljødirektoratets database.",
      },
      {
        swatch: "forurensning-gra",
        label: "Mørkegrått felt / prikk",
        text: "Registrert lokalitet uten tilstandsklasse (mistanke om forurensning, eldre registrering eller ikke ferdig undersøkt).",
      },
      {
        swatch: "forurensning-gul",
        label: "Gult felt",
        text: "Akseptabel tilstand ved dagens arealbruk (påvirkningsgrad 1) – krever tiltaksplan ved graving eller endret bruk.",
      },
      {
        swatch: "forurensning-oransje",
        label: "Oransje felt",
        text: "Akseptabel tilstand med vilkår / behov for oppfølging ved terrenginngrep.",
      },
      {
        swatch: "forurensning-lilla",
        label: "Lilla / rosa felt",
        text: "Påvist forurenset grunn (påvirkningsgrad 2) – krever særlige hensyn og tiltak ved graving.",
      },
      {
        swatch: "forurensning-rod",
        label: "Rødt felt",
        text: "Ikke akseptabel tilstand (påvirkningsgrad 3) – høy forurensningsgrad som krever opprydding eller tiltak.",
      },
    ],
    buyerAdvice:
      "Det er bare et fåtall av de registrerte lokalitetene som har fått en egen tilstandsklasse (gult, oransje, lilla eller rødt). De aller fleste registrerte områdene med forurenset grunn eller mistanke om forurensning vises derfor som mørkegrå felt (og prikker når du zoomer ut). Ved graving i registrerte områder krever forurensningsforskriften en tiltaksplan godkjent av kommunen.",
  },
  {
    id: "veitrafikkstoy",
    title: "Veitrafikkstøy",
    source: "Statens vegvesen",
    attributionText: "Veitrafikkstøy © Statens vegvesen",
    attributionUrl: "https://www.vegvesen.no/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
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
      "Støysonene er beregnet ut fra trafikkmengde, fartsgrense og terreng etter retningslinje T-1442. Gult og oransje felt (55–65 dB) utgjør gul støysone der uteplasser og oppholdsrom kan merke trafikkstøy, mens rødt og lilla felt (over 65 dB) utgjør rød støysone med høy støybelastning der ny bebyggelse normalt ikke tillates uten spesielle avbøtende tiltak og stille side.",
  },
  {
    id: "jernbanestoy",
    title: "Jernbanestøy",
    source: "Bane NOR",
    attributionText: "Jernbanestøy © Bane NOR",
    attributionUrl: "https://www.banenor.no/",
    licenseText: "Norsk lisens for offentlige data (NLOD)",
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
        label: "Rød støysone",
        text: "Rød støysone (over 68 dB døgnmiddel) – høy støybelastning nær jernbanelinjen.",
      },
    ],
    buyerAdvice:
      "Jernbanestøy oppleves ofte som kraftige støypulser når godstog eller persontog passerer, selv om døgnmiddelverdien er innenfor grensene. Merk at kartlaget ikke viser støysoner der sporet går i tunnel, eller på strekninger med færre togavganger som ennå ikke er støykartlagt av Bane NOR. Lydisolerende vinduer og plassering av uteplass og soverom bort fra sporet har stor betydning.",
  },
];

export function wmsTileUrl(hazard: Hazard, overrideLayers?: string, overrideStyle?: string): string {
  const version = hazard.wmsVersion ?? "1.1.1";
  const tileSize = String(hazard.wmsTileSize ?? 256);
  const dpiParams: Record<string, string> = hazard.wmsDpi
    ? {
        dpi: String(hazard.wmsDpi),
        map_resolution: String(hazard.wmsDpi),
        format_options: `dpi:${hazard.wmsDpi}`,
      }
    : {};
  const params = new URLSearchParams({
    service: "WMS",
    request: "GetMap",
    version,
    layers: overrideLayers ?? hazard.wmsLayer,
    styles: overrideStyle ?? hazard.wmsStyle ?? "",
    format: "image/png",
    transparent: "true",
    width: tileSize,
    height: tileSize,
    ...dpiParams,
    ...(hazard.wmsExtraParams ?? {}),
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
