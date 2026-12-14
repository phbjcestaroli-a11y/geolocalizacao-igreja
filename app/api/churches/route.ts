import { NextRequest } from "next/server";
import {
  CHRISTIAN_NAME_PATTERN,
  NEARBY_CHURCH_RADIUS_KM,
  NEARBY_CHURCH_RADIUS_METERS,
  churchDenomination,
  haversineKm,
  isChristianChurch,
  makeHeadquartersChurch,
  makeMapsSearchUrl,
  normalizeChurchName,
  type ChurchTags,
  type NearbyChurch,
} from "@/lib/churches";
import { CHURCH_LOCATION, CHURCH_NAME } from "@/lib/bairros";

type OverpassElement = {
  id: number;
  type: "node" | "way" | "relation";
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: ChurchTags;
};

type OverpassResponse = {
  elements?: OverpassElement[];
};

type GooglePlace = {
  id?: string;
  displayName?: { text?: string };
  location?: { latitude?: number; longitude?: number };
  googleMapsUri?: string;
};

type GooglePlacesResponse = {
  places?: GooglePlace[];
};

function isValidCoordinate(lat: number, lon: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

function buildOverpassQuery(lat: number, lon: number): string {
  const around = `(around:${NEARBY_CHURCH_RADIUS_METERS},${lat},${lon})`;

  return `
    [out:json][timeout:20];
    (
      nwr["amenity"="place_of_worship"]${around};
      nwr["religion"="christian"]${around};
      nwr["building"~"^(church|chapel|cathedral)$",i]${around};
      nwr["name"~"${CHRISTIAN_NAME_PATTERN}",i]${around};
    );
    out tags center;
  `;
}

async function searchGooglePlaces(
  lat: number,
  lon: number
): Promise<NearbyChurch[] | null> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) return null;

  const response = await fetch(
    "https://places.googleapis.com/v1/places:searchNearby",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.location,places.googleMapsUri",
      },
      body: JSON.stringify({
        includedTypes: ["church"],
        maxResultCount: 20,
        rankPreference: "DISTANCE",
        languageCode: "pt-BR",
        locationRestriction: {
          circle: {
            center: { latitude: lat, longitude: lon },
            radius: NEARBY_CHURCH_RADIUS_METERS,
          },
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    }
  );

  if (!response.ok) {
    console.warn(
      `Google Places indisponível para busca de igrejas (${response.status}).`
    );
    return null;
  }

  const data = (await response.json()) as GooglePlacesResponse;
  return (data.places ?? [])
    .flatMap<NearbyChurch>((place) => {
      const name = place.displayName?.text?.trim();
      const placeLat = place.location?.latitude;
      const placeLon = place.location?.longitude;

      if (
        !name ||
        placeLat === undefined ||
        placeLon === undefined ||
        !isValidCoordinate(placeLat, placeLon)
      ) {
        return [];
      }

      return [
        {
          id: `google-${place.id ?? `${placeLat}-${placeLon}`}`,
          name,
          lat: placeLat,
          lon: placeLon,
          distKm: haversineKm(lat, lon, placeLat, placeLon),
          denomination: churchDenomination({ name }),
          source: "Google Maps",
          mapsUrl: place.googleMapsUri ?? makeMapsSearchUrl(placeLat, placeLon),
        },
      ];
    })
    .filter((church) => church.distKm <= NEARBY_CHURCH_RADIUS_KM + 0.02)
    .sort((a, b) => a.distKm - b.distKm);
}

async function searchOpenStreetMap(
  lat: number,
  lon: number
): Promise<NearbyChurch[]> {
  const overpassResponse = await fetch(
    "https://overpass-api.de/api/interpreter",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": "ITD-Geolocalizacao/1.0",
      },
      body: new URLSearchParams({ data: buildOverpassQuery(lat, lon) }),
      cache: "no-store",
      signal: AbortSignal.timeout(18_000),
    }
  );

  if (!overpassResponse.ok) {
    throw new Error(`Overpass respondeu ${overpassResponse.status}`);
  }

  const data = (await overpassResponse.json()) as OverpassResponse;
  return (data.elements ?? [])
    .flatMap<NearbyChurch>((element) => {
      const elementLat = element.lat ?? element.center?.lat;
      const elementLon = element.lon ?? element.center?.lon;
      const tags = element.tags ?? {};

      if (
        elementLat === undefined ||
        elementLon === undefined ||
        !isValidCoordinate(elementLat, elementLon) ||
        !isChristianChurch(tags)
      ) {
        return [];
      }

      return [
        {
          id: `${element.type}-${element.id}`,
          name: tags.name!.trim(),
          lat: elementLat,
          lon: elementLon,
          distKm: haversineKm(lat, lon, elementLat, elementLon),
          denomination: churchDenomination(tags),
          source: "OpenStreetMap",
          mapsUrl: makeMapsSearchUrl(elementLat, elementLon),
        },
      ];
    })
    .filter((church) => church.distKm <= NEARBY_CHURCH_RADIUS_KM + 0.02)
    .sort((a, b) => a.distKm - b.distKm);
}

function removeDuplicates(churches: NearbyChurch[]): NearbyChurch[] {
  const unique: NearbyChurch[] = [];

  for (const church of churches) {
    const normalizedName = normalizeChurchName(church.name);
    const duplicate = unique.some(
      (existing) =>
        normalizeChurchName(existing.name) === normalizedName &&
        haversineKm(
          existing.lat,
          existing.lon,
          church.lat,
          church.lon
        ) < 0.08
    );

    if (!duplicate) unique.push(church);
  }

  return unique;
}

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lon = Number(request.nextUrl.searchParams.get("lng"));

  if (!request.nextUrl.searchParams.get("lat")?.trim() || !request.nextUrl.searchParams.get("lng")?.trim() || !isValidCoordinate(lat, lon)) {
    return Response.json(
      { error: "Coordenadas inválidas." },
      { status: 400 }
    );
  }

  try {
    const [googleResult, openStreetMapResult] = await Promise.all([
      searchGooglePlaces(lat, lon).catch((error) => {
        console.warn("Google Places indisponível para busca de igrejas:", error);
        return null;
      }),
      searchOpenStreetMap(lat, lon).catch((error) => {
        console.warn("OpenStreetMap indisponível para busca de igrejas:", error);
        return [] as NearbyChurch[];
      }),
    ]);
    const detectedChurches = [
      ...(googleResult ?? []),
      ...openStreetMapResult,
    ];

    const headquarters = makeHeadquartersChurch(lat, lon);
    const headquartersName = normalizeChurchName(CHURCH_NAME);
    const withoutHeadquartersDuplicates = removeDuplicates(
      detectedChurches
    ).filter(
      (church) => {
        const normalizedChurchName = normalizeChurchName(church.name);
        const isHeadquartersByName = normalizedChurchName.includes(
          headquartersName
        );
        const isAtHeadquarters =
          haversineKm(
            church.lat,
            church.lon,
            CHURCH_LOCATION.lat,
            CHURCH_LOCATION.lng
          ) < 0.12;

        return !isHeadquartersByName && !isAtHeadquarters;
      }
    ).sort((a, b) => a.distKm - b.distKm);

    const churches =
      headquarters.distKm <= NEARBY_CHURCH_RADIUS_KM
        ? [headquarters, ...withoutHeadquartersDuplicates]
        : withoutHeadquartersDuplicates;

    const sources = googleResult
      ? ["Google Maps", "OpenStreetMap"]
      : ["OpenStreetMap (modo alternativo)"];

    return Response.json({
      churches: churches.slice(0, 30),
      radiusMeters: NEARBY_CHURCH_RADIUS_METERS,
      sources: [...sources],
    });
  } catch (error) {
    console.error("Falha ao buscar igrejas próximas:", error);
    return Response.json(
      { error: "Não foi possível consultar as igrejas agora." },
      { status: 502 }
    );
  }
}
