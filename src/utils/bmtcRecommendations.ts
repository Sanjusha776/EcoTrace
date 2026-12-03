
import { getWalkingDistance } from "./roadDistance";

export interface BusStop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

interface GeoJSONFeature {
  type: string;
  properties: {
    name: string;
    id?: string | number;
  };
  geometry: {
    type: string;
    coordinates: [number, number];
  };
}

interface GeoJSONData {
  type: string;
  features: GeoJSONFeature[];
}

interface BMTCRoute {
  name: string;
  full_name: string;
  trip_count: string;
  stop_count: string;
  stop_list: string;
  id: string;
  direction_id: string;
}

export interface NearbyBusStop {
  stop: BusStop;
  distanceKm: number;
}

export interface RouteCandidate {
  route: string;
  fromStop: string;
  toStop: string;
  fromStopDistanceKm: number | null;
  toStopDistanceKm: number | null;
  totalWalkingDistanceKm: number | null;
  directionId: string;
}

interface BusStopWithWalkingDistance {
  stop: BusStop;
  walkingDistanceKm: number | null;
}

function normaliseName(name: string): string {
  return name
    .normalize("NFC")
    .replace(/[\u200B-\u200F\uFEFF\u00AD]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase();
}

// Haversine is used only to shortlist nearby stops.
// It is NOT used as the displayed walking distance.
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return (
    2 *
    earthRadiusKm *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

// CSV parser supports quoted fields, commas, escaped quotes and newlines.
function parseCSV(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !inQuotes
    ) {
      if (char === "\r" && text[i + 1] === "\n") i++;

      row.push(field);
      field = "";

      if (row.some((value) => value.trim() !== "")) {
        rows.push(row);
      }

      row = [];
    } else {
      field += char;
    }
  }

  row.push(field);

  if (row.some((value) => value.trim() !== "")) {
    rows.push(row);
  }

  const headers = (rows.shift() ?? []).map((header) =>
    header.trim().replace(/^\uFEFF/, ""),
  );

  return rows.map((values) => {
    const record: Record<string, string> = {};

    headers.forEach((header, index) => {
      record[header] = values[index] ?? "";
    });

    return record;
  });
}

// routes.csv stores stop_list as a Python-style list of quoted strings.
function parseStopList(value: string): string[] {
  const result: string[] = [];
  const text = value.trim();

  if (!text.startsWith("[")) return result;

  let i = 1;

  while (i < text.length) {
    while (i < text.length && /[\s,]/.test(text[i])) i++;

    if (text[i] === "]" || i >= text.length) break;

    const quote = text[i];

    if (quote !== "'" && quote !== '"') break;

    i++;
    let name = "";

    while (i < text.length) {
      if (text[i] === "\\" && i + 1 < text.length) {
        name += text[i + 1];
        i += 2;
      } else if (text[i] === quote) {
        i++;
        break;
      } else {
        name += text[i];
        i++;
      }
    }

    if (name.trim()) result.push(name.trim());
  }

  return result;
}

let cachedData: {
  stops: BusStop[];
  routes: BMTCRoute[];
} | null = null;

let loadingPromise: Promise<{
  stops: BusStop[];
  routes: BMTCRoute[];
}> | null = null;

async function loadBMTCData(): Promise<{
  stops: BusStop[];
  routes: BMTCRoute[];
}> {
  if (cachedData) return cachedData;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    const [stopsResponse, routesResponse] = await Promise.all([
      fetch(`${import.meta.env.BASE_URL}data/bmtc/stops.geojson`),
      fetch(`${import.meta.env.BASE_URL}data/bmtc/routes.csv`),
    ]);

    if (!stopsResponse.ok || !routesResponse.ok) {
      throw new Error(
        "Could not load BMTC data. Check public/data/bmtc/.",
      );
    }

    const geoJSON = (await stopsResponse.json()) as GeoJSONData;
    const csvText = await routesResponse.text();

    const stops: BusStop[] = geoJSON.features
      .filter(
        (feature) =>
          feature.geometry?.type === "Point" &&
          Array.isArray(feature.geometry.coordinates) &&
          feature.geometry.coordinates.length >= 2,
      )
      .map((feature, index) => {
        const [longitude, latitude] = feature.geometry.coordinates;

        return {
          id: String(feature.properties?.id ?? index),
          name: feature.properties?.name ?? "",
          latitude,
          longitude,
        };
      })
      .filter(
        (stop) =>
          stop.name.length > 0 &&
          Number.isFinite(stop.latitude) &&
          Number.isFinite(stop.longitude) &&
          Math.abs(stop.latitude) <= 90 &&
          Math.abs(stop.longitude) <= 180,
      );

    const routes: BMTCRoute[] = parseCSV(csvText)
      .map((row) => ({
        name: row.name ?? "",
        full_name: row.full_name ?? "",
        trip_count: row.trip_count ?? "0",
        stop_count: row.stop_count ?? "0",
        stop_list: row.stop_list ?? "",
        id: row.id ?? "",
        direction_id: row.direction_id ?? "",
      }))
      .filter((route) => route.name && route.stop_list);

    cachedData = { stops, routes };
    return cachedData;
  })();

  try {
    return await loadingPromise;
  } catch (error) {
    loadingPromise = null;
    throw error;
  }
}

export function findNearbyBusStops(
  latitude: number,
  longitude: number,
  stops: BusStop[],
  radiusKm = 2,
): NearbyBusStop[] {
  return stops
    .map((stop) => ({
      stop,
      distanceKm: calculateDistance(
        latitude,
        longitude,
        stop.latitude,
        stop.longitude,
      ),
    }))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

// Obtain actual walking distances for the shortlisted stops.
async function addWalkingDistances(
  stops: NearbyBusStop[],
  latitude: number,
  longitude: number,
): Promise<BusStopWithWalkingDistance[]> {
  return Promise.all(
    stops.map(async ({ stop }) => ({
      stop,
      walkingDistanceKm: await getWalkingDistance(
        latitude,
        longitude,
        stop.latitude,
        stop.longitude,
      ),
    })),
  );
}

export async function findBMTCRecommendations(
  sourceLatitude: number,
  sourceLongitude: number,
  destinationLatitude: number,
  destinationLongitude: number,
  radiusKm = 2,
): Promise<RouteCandidate[]> {
  const coordinates = [
    sourceLatitude,
    sourceLongitude,
    destinationLatitude,
    destinationLongitude,
  ];

  if (!coordinates.every(Number.isFinite)) return [];

  const { stops, routes } = await loadBMTCData();

  // Step 1: Use Haversine to shortlist candidate stops.
  const nearbyFromStops = findNearbyBusStops(
    sourceLatitude,
    sourceLongitude,
    stops,
    radiusKm,
  ).slice(0, 3);

  const nearbyToStops = findNearbyBusStops(
    destinationLatitude,
    destinationLongitude,
    stops,
    radiusKm,
  ).slice(0, 3);

  if (!nearbyFromStops.length || !nearbyToStops.length) {
    return [];
  }

  // Step 2: Get actual walking distances from ORS.
  const [fromStops, toStops] = await Promise.all([
    addWalkingDistances(
      nearbyFromStops,
      sourceLatitude,
      sourceLongitude,
    ),
    addWalkingDistances(
      nearbyToStops,
      destinationLatitude,
      destinationLongitude,
    ),
  ]);

  const candidates: RouteCandidate[] = [];

  // Step 3: Match stops against routes and validate direction.
  for (const route of routes) {
    const routeStops = parseStopList(route.stop_list);

    if (routeStops.length < 2) continue;

    const indexesByName = new Map<string, number[]>();

    routeStops.forEach((stopName, index) => {
      const key = normaliseName(stopName);
      const indexes = indexesByName.get(key) ?? [];

      indexes.push(index);
      indexesByName.set(key, indexes);
    });

    for (const from of fromStops) {
      const fromIndexes = indexesByName.get(
        normaliseName(from.stop.name),
      );

      if (!fromIndexes) continue;

      for (const to of toStops) {
        const toIndexes = indexesByName.get(
          normaliseName(to.stop.name),
        );

        if (!toIndexes) continue;

        // Destination must occur after boarding.
        const travelsForward = fromIndexes.some((fromIndex) =>
          toIndexes.some((toIndex) => toIndex > fromIndex),
        );

        if (!travelsForward) continue;

        const totalWalkingDistanceKm =
          from.walkingDistanceKm !== null &&
          to.walkingDistanceKm !== null
            ? from.walkingDistanceKm + to.walkingDistanceKm
            : null;

        candidates.push({
          route: route.name,
          fromStop: from.stop.name,
          toStop: to.stop.name,
          fromStopDistanceKm: from.walkingDistanceKm,
          toStopDistanceKm: to.walkingDistanceKm,
          totalWalkingDistanceKm,
          directionId: route.direction_id,
        });
      }
    }
  }

  // Step 4: Keep the best stop pair for each route and direction.
  const bestByRoute = new Map<string, RouteCandidate>();

  for (const candidate of candidates) {
    const key = `${candidate.route}|${candidate.directionId}`;
    const current = bestByRoute.get(key);

    const candidateDistance =
      candidate.totalWalkingDistanceKm ?? Infinity;

    const currentDistance =
      current?.totalWalkingDistanceKm ?? Infinity;

    if (!current || candidateDistance < currentDistance) {
      bestByRoute.set(key, candidate);
    }
  }

  // Routes with available ORS distances rank first.
  return Array.from(bestByRoute.values())
    .sort((a, b) => {
      if (a.totalWalkingDistanceKm === null) return 1;
      if (b.totalWalkingDistanceKm === null) return -1;

      return (
        a.totalWalkingDistanceKm - b.totalWalkingDistanceKm
      );
    })
    .slice(0, 5);
}
