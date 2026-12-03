
import { getWalkingDistance } from "./roadDistance";

export interface MetroStation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface MetroLeg {
  line: string;
  lineColor: string;
  fromStation: string;
  toStation: string;
  stations: string[];
}

export interface MetroCandidate {
  fromStation: string;
  toStation: string;
  fromStationDistanceKm: number | null;
  toStationDistanceKm: number | null;
  totalWalkingDistanceKm: number | null;
  interchangeStations: string[];
  legs: MetroLeg[];
  totalStations: number;
}

interface GTFSStop {
  stop_id: string;
  stop_name: string;
  stop_lat: string;
  stop_lon: string;
  parent_station: string;
  location_type: string;
}

interface GTFSRoute {
  route_id: string;
  route_short_name: string;
  route_color: string;
}

interface GTFSRouteTrip {
  trip_id: string;
  route_id: string;
}

interface GTFSStopTime {
  trip_id: string;
  stop_id: string;
  stop_sequence: string;
}

interface GTFSTransfer {
  from_stop_id: string;
  to_stop_id: string;
  from_route_id: string;
  to_route_id: string;
}

interface MetroData {
  stations: MetroStation[];
  stationById: Map<string, MetroStation>;
  platformToStation: Map<string, string>;
  routes: Map<string, GTFSRoute>;
  adjacency: Map<string, Map<string, Set<string>>>;
  interchangePermissions: Set<string>;
}

interface NearbyStation {
  station: MetroStation;
  distanceKm: number;
}

interface SearchState {
  stationId: string;
  lineId: string;
  cost: number;
  stationIds: string[];
  lineIds: string[];
}

const EARTH_RADIUS_KM = 6371;

let cachedData: MetroData | null = null;
let loadingPromise: Promise<MetroData> | null = null;

// --------------------------------------------------
// CSV PARSER
// --------------------------------------------------

function parseCSV(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      if (insideQuotes && text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      row.push(field);
      field = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      if (char === "\r" && text[i + 1] === "\n") {
        i++;
      }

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
    header.trim().replace(/^\uFEFF/, "")
  );

  return rows.map((values) => {
    const record: Record<string, string> = {};

    headers.forEach((header, index) => {
      record[header] = (values[index] ?? "").trim();
    });

    return record;
  });
}

// --------------------------------------------------
// HAVERSINE DISTANCE
// --------------------------------------------------

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRadians = (value: number) =>
    (value * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return (
    2 *
    EARTH_RADIUS_KM *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

// --------------------------------------------------
// LOAD LOCAL METRO DATA
// --------------------------------------------------

async function loadMetroData(): Promise<MetroData> {
  if (cachedData) return cachedData;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    const base = `${import.meta.env.BASE_URL}data/metro/`;

    const [
      stopsResponse,
      routesResponse,
      tripsResponse,
      stopTimesResponse,
      transfersResponse,
    ] = await Promise.all([
      fetch(`${base}stops.txt`),
      fetch(`${base}routes.txt`),
      fetch(`${base}trips.txt`),
      fetch(`${base}stop_times.txt`),
      fetch(`${base}transfers.txt`),
    ]);

    if (
      !stopsResponse.ok ||
      !routesResponse.ok ||
      !tripsResponse.ok ||
      !stopTimesResponse.ok ||
      !transfersResponse.ok
    ) {
      throw new Error(
        "Could not load metro data. Check that all five GTFS files are inside public/data/metro/."
      );
    }

    const [
      stopsText,
      routesText,
      tripsText,
      stopTimesText,
      transfersText,
    ] = await Promise.all([
      stopsResponse.text(),
      routesResponse.text(),
      tripsResponse.text(),
      stopTimesResponse.text(),
      transfersResponse.text(),
    ]);

    const stops = parseCSV(stopsText) as unknown as GTFSStop[];
    const routes = parseCSV(routesText) as unknown as GTFSRoute[];
    const trips = parseCSV(tripsText) as unknown as GTFSRouteTrip[];
    const stopTimes = parseCSV(stopTimesText) as unknown as GTFSStopTime[];
    const transfers = parseCSV(transfersText) as unknown as GTFSTransfer[];

    const stationRows = stops.filter(
      (stop) => stop.location_type === "1"
    );

    const stations: MetroStation[] = stationRows
      .map((stop) => ({
        id: stop.stop_id,
        name: stop.stop_name,
        latitude: Number(stop.stop_lat),
        longitude: Number(stop.stop_lon),
      }))
      .filter(
        (station) =>
          station.name &&
          Number.isFinite(station.latitude) &&
          Number.isFinite(station.longitude) &&
          Math.abs(station.latitude) <= 90 &&
          Math.abs(station.longitude) <= 180
      );

    const stationById = new Map(
      stations.map((station) => [station.id, station])
    );

    const platformToStation = new Map<string, string>();

    stops.forEach((stop) => {
      if (stop.location_type === "1") {
        platformToStation.set(stop.stop_id, stop.stop_id);
      } else if (
        stop.parent_station &&
        stationById.has(stop.parent_station)
      ) {
        platformToStation.set(
          stop.stop_id,
          stop.parent_station
        );
      }
    });

    const routeMap = new Map<string, GTFSRoute>();

    routes.forEach((route) => {
      routeMap.set(route.route_id, route);
    });

    const tripToRoute = new Map<string, string>();

    trips.forEach((trip) => {
      tripToRoute.set(trip.trip_id, trip.route_id);
    });

    const timesByTrip = new Map<string, GTFSStopTime[]>();

    stopTimes.forEach((stopTime) => {
      const list = timesByTrip.get(stopTime.trip_id) ?? [];
      list.push(stopTime);
      timesByTrip.set(stopTime.trip_id, list);
    });

    const adjacency = new Map<
      string,
      Map<string, Set<string>>
    >();

    function addConnection(
      fromStation: string,
      toStation: string,
      routeId: string
    ) {
      if (fromStation === toStation) return;
      if (!stationById.has(fromStation)) return;
      if (!stationById.has(toStation)) return;

      let destinations = adjacency.get(fromStation);

      if (!destinations) {
        destinations = new Map();
        adjacency.set(fromStation, destinations);
      }

      let routeIds = destinations.get(toStation);

      if (!routeIds) {
        routeIds = new Set();
        destinations.set(toStation, routeIds);
      }

      routeIds.add(routeId);
    }

    timesByTrip.forEach((tripStops, tripId) => {
      const routeId = tripToRoute.get(tripId);

      if (!routeId || !routeMap.has(routeId)) return;

      tripStops.sort(
        (a, b) =>
          Number(a.stop_sequence) -
          Number(b.stop_sequence)
      );

      const stationSequence: string[] = [];

      tripStops.forEach((stopTime) => {
        const stationId = platformToStation.get(
          stopTime.stop_id
        );

        if (!stationId) return;

        const previous =
          stationSequence[stationSequence.length - 1];

        if (previous !== stationId) {
          stationSequence.push(stationId);
        }
      });

      for (let i = 0; i < stationSequence.length - 1; i++) {
        addConnection(
          stationSequence[i],
          stationSequence[i + 1],
          routeId
        );
      }
    });

    const interchangePermissions = new Set<string>();

    transfers.forEach((transfer) => {
      if (
        !transfer.from_route_id ||
        !transfer.to_route_id
      ) {
        return;
      }

      const fromStation = platformToStation.get(
        transfer.from_stop_id
      );

      const toStation = platformToStation.get(
        transfer.to_stop_id
      );

      if (!fromStation || fromStation !== toStation) return;

      interchangePermissions.add(
        `${fromStation}|${transfer.from_route_id}|${transfer.to_route_id}`
      );
    });

    cachedData = {
      stations,
      stationById,
      platformToStation,
      routes: routeMap,
      adjacency,
      interchangePermissions,
    };

    return cachedData;
  })();

  try {
    return await loadingPromise;
  } catch (error) {
    loadingPromise = null;
    throw error;
  }
}

// --------------------------------------------------
// FIND NEARBY METRO STATIONS
// --------------------------------------------------

function findNearbyStations(
  latitude: number,
  longitude: number,
  stations: MetroStation[],
  radiusKm: number
): NearbyStation[] {
  return stations
    .map((station) => ({
      station,
      distanceKm: calculateDistance(
        latitude,
        longitude,
        station.latitude,
        station.longitude
      ),
    }))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 3);
}

// --------------------------------------------------
// FIND A VALID JOURNEY USING DIJKSTRA'S ALGORITHM
// --------------------------------------------------

function findJourney(
  startId: string,
  destinationId: string,
  data: MetroData
): SearchState | null {
  if (startId === destinationId) return null;

  const queue: SearchState[] = [];
  const bestCosts = new Map<string, number>();

  const startConnections = data.adjacency.get(startId);

  if (!startConnections) return null;

  startConnections.forEach((routeIds, nextStationId) => {
    routeIds.forEach((routeId) => {
      queue.push({
        stationId: nextStationId,
        lineId: routeId,
        cost: 1,
        stationIds: [startId, nextStationId],
        lineIds: [routeId],
      });
    });
  });

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);

    const current = queue.shift()!;

    const stateKey =
      `${current.stationId}|${current.lineId}`;

    if (
      current.cost >=
      (bestCosts.get(stateKey) ?? Infinity)
    ) {
      continue;
    }

    bestCosts.set(stateKey, current.cost);

    if (current.stationId === destinationId) {
      return current;
    }

    const connections = data.adjacency.get(
      current.stationId
    );

    if (!connections) continue;

    connections.forEach((routeIds, nextStationId) => {
      routeIds.forEach((nextRouteId) => {
        const changingLine =
          nextRouteId !== current.lineId;

        if (changingLine) {
          const permission =
            `${current.stationId}|${current.lineId}|${nextRouteId}`;

          if (!data.interchangePermissions.has(permission)) {
            return;
          }
        }

        const nextCost =
          current.cost + 1 + (changingLine ? 5 : 0);

        const nextKey =
          `${nextStationId}|${nextRouteId}`;

        if (
          nextCost >=
          (bestCosts.get(nextKey) ?? Infinity)
        ) {
          return;
        }

        queue.push({
          stationId: nextStationId,
          lineId: nextRouteId,
          cost: nextCost,
          stationIds: [
            ...current.stationIds,
            nextStationId,
          ],
          lineIds: [
            ...current.lineIds,
            nextRouteId,
          ],
        });
      });
    });
  }

  return null;
}

// --------------------------------------------------
// CONVERT JOURNEY INTO LINE-BY-LINE LEGS
// --------------------------------------------------

function buildLegs(
  journey: SearchState,
  data: MetroData
): MetroLeg[] {
  const legs: MetroLeg[] = [];

  for (
    let i = 0;
    i < journey.stationIds.length - 1;
    i++
  ) {
    const lineId = journey.lineIds[i];
    const route = data.routes.get(lineId);

    if (!route) continue;

    const fromStation = data.stationById.get(
      journey.stationIds[i]
    );

    const toStation = data.stationById.get(
      journey.stationIds[i + 1]
    );

    if (!fromStation || !toStation) continue;

    const lineName = route.route_short_name;
    const lineColor = `#${route.route_color || "808080"}`;

    const previousLeg = legs[legs.length - 1];

    if (previousLeg && previousLeg.line === lineName) {
      previousLeg.toStation = toStation.name;
      previousLeg.stations.push(toStation.name);
    } else {
      legs.push({
        line: lineName,
        lineColor,
        fromStation: fromStation.name,
        toStation: toStation.name,
        stations: [
          fromStation.name,
          toStation.name,
        ],
      });
    }
  }

  return legs;
}

// --------------------------------------------------
// GET ACTUAL WALKING DISTANCES USING ORS
// --------------------------------------------------

async function getStationWalkingDistances(
  nearbyStations: NearbyStation[],
  latitude: number,
  longitude: number
): Promise<Map<string, number | null>> {
  const results = await Promise.all(
    nearbyStations.map(async ({ station }) => {
      const distance = await getWalkingDistance(
        latitude,
        longitude,
        station.latitude,
        station.longitude
      );

      return [station.id, distance] as const;
    })
  );

  return new Map(results);
}

// --------------------------------------------------
// PUBLIC FUNCTION
// --------------------------------------------------

export async function findMetroRecommendations(
  sourceLatitude: number,
  sourceLongitude: number,
  destinationLatitude: number,
  destinationLongitude: number,
  radiusKm = 2
): Promise<MetroCandidate[]> {
  const coordinates = [
    sourceLatitude,
    sourceLongitude,
    destinationLatitude,
    destinationLongitude,
  ];

  if (!coordinates.every(Number.isFinite)) {
    return [];
  }

  const data = await loadMetroData();

  // Step 1: Shortlist nearby stations using Haversine.
  const nearbySources = findNearbyStations(
    sourceLatitude,
    sourceLongitude,
    data.stations,
    radiusKm
  );

  const nearbyDestinations = findNearbyStations(
    destinationLatitude,
    destinationLongitude,
    data.stations,
    radiusKm
  );

  if (
    nearbySources.length === 0 ||
    nearbyDestinations.length === 0
  ) {
    return [];
  }

  // Step 2: Calculate actual walking distances using ORS.
  const [sourceWalkingMap, destinationWalkingMap] =
    await Promise.all([
      getStationWalkingDistances(
        nearbySources,
        sourceLatitude,
        sourceLongitude
      ),
      getStationWalkingDistances(
        nearbyDestinations,
        destinationLatitude,
        destinationLongitude
      ),
    ]);

  const candidates: MetroCandidate[] = [];

  // Step 3: Find journeys between candidate stations.
  for (const source of nearbySources) {
    for (const destination of nearbyDestinations) {
      if (source.station.id === destination.station.id) {
        continue;
      }

      const journey = findJourney(
        source.station.id,
        destination.station.id,
        data
      );

      if (!journey) continue;

      const legs = buildLegs(journey, data);

      if (legs.length === 0) continue;

      const interchangeStations = legs
        .slice(0, -1)
        .map((leg) => leg.toStation);

      const fromWalking =
        sourceWalkingMap.get(source.station.id) ?? null;

      const toWalking =
        destinationWalkingMap.get(destination.station.id) ?? null;

      const totalWalkingDistanceKm =
        fromWalking !== null && toWalking !== null
          ? fromWalking + toWalking
          : null;

      candidates.push({
        fromStation: source.station.name,
        toStation: destination.station.name,
        fromStationDistanceKm: fromWalking,
        toStationDistanceKm: toWalking,
        totalWalkingDistanceKm,
        interchangeStations,
        legs,
        totalStations: journey.stationIds.length,
      });
    }
  }

  // Step 4: Remove duplicate station-to-station journeys.
  const unique = new Map<string, MetroCandidate>();

  candidates.forEach((candidate) => {
    const key = [
      candidate.fromStation,
      candidate.toStation,
      candidate.legs.map((leg) => leg.line).join("-"),
    ].join("|");

    const previous = unique.get(key);

    const candidateDistance =
      candidate.totalWalkingDistanceKm ?? Infinity;

    const previousDistance =
      previous?.totalWalkingDistanceKm ?? Infinity;

    if (!previous || candidateDistance < previousDistance) {
      unique.set(key, candidate);
    }
  });

  // Step 5: Prefer shorter total walking distance first.
  // If walking distances are equal, prefer fewer line changes.
  return Array.from(unique.values())
    .sort((a, b) => {
      const aWalking =
        a.totalWalkingDistanceKm ?? Infinity;

      const bWalking =
        b.totalWalkingDistanceKm ?? Infinity;

      if (aWalking !== bWalking) {
        return aWalking - bWalking;
      }

      if (a.legs.length !== b.legs.length) {
        return a.legs.length - b.legs.length;
      }

      return a.totalStations - b.totalStations;
    })
    .slice(0, 1);
}
