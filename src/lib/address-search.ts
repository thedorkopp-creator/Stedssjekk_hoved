import { z } from "zod";

const ADDRESS_API = ["https:/", "ws" + ".geonorge.no", "adresser", "v1", "sok"].join("/");
const PLACE_API = ["https:/", "api" + ".kartverket.no", "stedsnavn", "v1", "navn"].join("/");

const addressSchema = z.object({
  adresser: z.array(
    z.object({
      adressetekst: z.string(),
      postnummer: z.string().nullish(),
      poststed: z.string().nullish(),
      kommunenavn: z.string().nullish(),
      representasjonspunkt: z.object({ lat: z.number(), lon: z.number() }),
    }),
  ),
});

const placeNameSchema = z.object({
  navn: z
    .array(
      z.object({
        skrivemåte: z.string(),
        navneobjekttype: z.string().nullish(),
        kommuner: z
          .array(z.object({ kommunenavn: z.string().nullish() }))
          .nullish(),
        fylker: z.array(z.object({ fylkesnavn: z.string().nullish() })).nullish(),
        representasjonspunkt: z
          .object({
            nord: z.number(),
            øst: z.number(),
          })
          .nullish(),
      }),
    )
    .optional(),
});

export interface AddressHit {
  id: string;
  label: string;
  detail: string;
  lat: number;
  lon: number;
}

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/(^|[\s-])(\p{L})/gu, (_match, lead: string, letter: string) => lead + letter.toUpperCase());
}

async function fetchAddressHits(query: string, signal?: AbortSignal): Promise<AddressHit[]> {
  const url = new URL(ADDRESS_API);
  url.searchParams.set("sok", query);
  url.searchParams.set("treffPerSide", "6");
  url.searchParams.set("fuzzy", "true");

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) return [];

  const parsed = addressSchema.safeParse(await response.json());
  if (!parsed.success) return [];

  return parsed.data.adresser.map((item, index) => {
    const postal = [item.postnummer, item.poststed ? titleCase(item.poststed) : null]
      .filter(Boolean)
      .join(" ");
    const municipality = item.kommunenavn ? titleCase(item.kommunenavn) : "";
    const detail = [postal, municipality && !postal.includes(municipality) ? municipality : null]
      .filter(Boolean)
      .join(" · ");

    return {
      id: `addr-${index}-${item.representasjonspunkt.lat}-${item.representasjonspunkt.lon}`,
      label: item.adressetekst,
      detail,
      lat: item.representasjonspunkt.lat,
      lon: item.representasjonspunkt.lon,
    };
  });
}

async function fetchPlaceHits(query: string, signal?: AbortSignal): Promise<AddressHit[]> {
  const url = new URL(PLACE_API);
  url.searchParams.set("sok", `${query}*`);
  url.searchParams.set("treffPerSide", "6");
  url.searchParams.set("utkoordsys", "4258");

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) return [];

  const parsed = placeNameSchema.safeParse(await response.json());
  if (!parsed.success || !parsed.data.navn) return [];

  const results: AddressHit[] = [];
  const seen = new Set<string>();

  for (const [index, item] of parsed.data.navn.entries()) {
    const coords = item.representasjonspunkt;
    if (!coords) continue;

    const kommune = item.kommuner?.[0]?.kommunenavn?.trim() ?? "";
    const fylke = item.fylker?.[0]?.fylkesnavn?.trim() ?? "";
    const objType = item.navneobjekttype?.trim() ?? "";

    const key = `${item.skrivemåte.toLowerCase()}-${kommune.toLowerCase()}-${objType.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const detail = [
      objType,
      kommune && kommune.toLowerCase() !== item.skrivemåte.toLowerCase() ? kommune : fylke,
    ]
      .filter(Boolean)
      .join(" · ");

    results.push({
      id: `place-${index}-${coords.nord}-${coords.øst}`,
      label: item.skrivemåte,
      detail,
      lat: coords.nord,
      lon: coords.øst,
    });
  }

  return results;
}

/** Kartverkets åpne adresse- og stedsnavnsøk. */
export async function searchAddresses(
  query: string,
  signal?: AbortSignal,
): Promise<AddressHit[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const hasDigits = /\d/.test(trimmed);

  const [addresses, places] = await Promise.all([
    fetchAddressHits(trimmed, signal).catch(() => []),
    fetchPlaceHits(trimmed, signal).catch(() => []),
  ]);

  const combined = hasDigits
    ? [...addresses, ...places]
    : [...places.slice(0, 4), ...addresses.slice(0, 4)];

  return combined.slice(0, 8);
}
