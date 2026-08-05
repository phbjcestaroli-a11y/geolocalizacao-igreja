import {
  CHURCH_LOCATION,
  CHURCH_MAPS_URL,
  CHURCH_NAME,
} from "@/lib/bairros";

// 500 m deixa a lista realmente local, adequada para a busca por morador.
export const NEARBY_CHURCH_RADIUS_METERS = 500;
export const NEARBY_CHURCH_RADIUS_KM =
  NEARBY_CHURCH_RADIUS_METERS / 1000;

export type NearbyChurch = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  distKm: number;
  denomination?: string;
  source: "Google Maps" | "OpenStreetMap" | "Igreja principal";
  isHeadquarters?: boolean;
  mapsUrl?: string;
};

export type ChurchTags = Record<string, string | undefined>;

// Além das tags religiosas do OpenStreetMap, cobre nomes comuns de igrejas
// evangélicas e referências bíblicas que muitas vezes são o único cadastro.
export const CHRISTIAN_NAME_PATTERN =
  "igreja|evang[eé]lic|evangelho|assembleia|batista|presbiterian|pentecostal|adventista|congrega[cç][aã]o|minist[eé]rio|templo|comunidade crist[aã]|miss[aã]o|capela|catedral|par[oó]quia|santu[aá]rio|cristo|jesus|deus|senhor|jeov[aá]|b[ií]blia|gospel|si[aã]o|betel|gets[eê]mani|shalom|maranata|calv[aá]rio|nazaren|apost[oó]lic|prof[eé]tic|quadrangular|universal|mundial|gra[cç]a|paz e vida|sara nossa terra";

const christianNameRegex = new RegExp(CHRISTIAN_NAME_PATTERN, "i");
const evangelicalNameRegex =
  /evang[eé]lic|assembleia|batista|presbiterian|pentecostal|adventista|congrega[cç][aã]o|minist[eé]rio|gospel|quadrangular|universal|mundial|paz e vida|sara nossa terra|deus [eé] amor/i;

const nonChristianReligions = new Set([
  "buddhist",
  "hindu",
  "jewish",
  "muslim",
  "shinto",
  "sikh",
  "taoist",
]);

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const earthRadiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return (
    earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

export function normalizeChurchName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^a-z0-9]/g, "");
}

export function isChristianChurch(tags: ChurchTags): boolean {
  const name = tags.name?.trim() ?? "";
  const religion = tags.religion?.toLocaleLowerCase("pt-BR");
  const isExplicitChristian = religion === "christian";
  const isPlaceOfWorship = tags.amenity === "place_of_worship";
  const isChurchBuilding = /^(church|chapel|cathedral)$/i.test(
    tags.building ?? ""
  );

  if (!name || (religion && nonChristianReligions.has(religion))) {
    return false;
  }

  if (isExplicitChristian || isPlaceOfWorship || isChurchBuilding) {
    return true;
  }

  // Evita interpretar ruas, bairros e limites com nomes religiosos como igreja.
  if (tags.highway || tags.place || tags.boundary || tags.waterway) {
    return false;
  }

  return christianNameRegex.test(name);
}

export function churchDenomination(tags: ChurchTags): string | undefined {
  if (tags.denomination) {
    return tags.denomination.replaceAll("_", " ");
  }

  const name = tags.name ?? "";
  if (evangelicalNameRegex.test(name)) return "evangélica";
  if (/cat[oó]lic|par[oó]quia|capela|santu[aá]rio/i.test(name)) {
    return "católica";
  }
  if (tags.religion === "christian") return "cristã";

  return undefined;
}

export function makeMapsSearchUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
}

export function makeHeadquartersChurch(
  memberLat: number,
  memberLon: number
): NearbyChurch {
  return {
    id: "headquarters",
    name: CHURCH_NAME,
    lat: CHURCH_LOCATION.lat,
    lon: CHURCH_LOCATION.lng,
    distKm: haversineKm(
      memberLat,
      memberLon,
      CHURCH_LOCATION.lat,
      CHURCH_LOCATION.lng
    ),
    denomination: "Igreja principal · ITD",
    source: "Igreja principal",
    isHeadquarters: true,
    mapsUrl: CHURCH_MAPS_URL,
  };
}
