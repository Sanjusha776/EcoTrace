
export interface Coordinates {
  latitude: number;
  longitude: number;
}

interface RouteResponse {
  distanceKm: number;
  durationMinutes: number;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name?: string;
}

const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  `https://${window.location.hostname}:3001`
).replace(/\/$/, "");

// Cache results and in-progress requests.
const geocodeCache = new Map<string, Promise<Coordinates>>();
const routeCache = new Map<string, Promise<number>>();

// Keep public Nominatim requests at least 1 second apart.
let nominatimQueue = Promise.resolve();
let lastNominatimRequest = 0;

// Bengaluru's approximate bounding box.
const BENGALURU_VIEWBOX = "77.35,13.15,77.85,12.75";

// Normalise common Bengaluru locality spellings.
function normalisePlaceName(place: string): string {
  const clean = place.trim().toLowerCase().replace(/\s+/g, " ");

  const aliases: Record<string, string> = {
    "kr pura": "Krishnarajapuram",
    "kr puram": "Krishnarajapuram",
    "krishnarajapura": "Krishnarajapuram",
    "krishnarajapuram": "Krishnarajapuram",
  };

  return aliases[clean] ?? place.trim();
}

async function fetchNominatim(url: string) {
  const request = nominatimQueue.then(async () => {
    const wait = Math.max(
      0,
      1000 - (Date.now() - lastNominatimRequest)
    );

    if (wait > 0) {
      await new Promise(resolve => setTimeout(resolve, wait));
    }

    lastNominatimRequest = Date.now();

    return fetch(url, {
      headers: {
        Accept: "application/json",
      },
    });
  });

  nominatimQueue = request.then(
    () => undefined,
    () => undefined
  );

  return request;
}

/**
 * Convert a Bengaluru place name into coordinates.
 */
export async function geocodeBengaluru(
  place: string
): Promise<Coordinates> {
  const cleanPlace = place.trim();

  if (!cleanPlace) {
    throw new Error("Please enter a location.");
  }

  const searchPlace = normalisePlaceName(cleanPlace);
  const cacheKey = searchPlace.toLowerCase();

  const cached = geocodeCache.get(cacheKey);
  if (cached) return cached;

  const url =
    "https://nominatim.openstreetmap.org/search?" +
    new URLSearchParams({
      q: `${searchPlace}, Bengaluru, Karnataka, India`,
      format: "json",
      limit: "5",
      viewbox: BENGALURU_VIEWBOX,
      bounded: "1",
      countrycodes: "in",
    }).toString();

  const request = (async () => {
    const response = await fetchNominatim(url);

    if (!response.ok) {
      throw new Error(
        "Unable to search for the location. Please try again."
      );
    }

    const data = await response.json() as NominatimResult[];

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error(
        `Could not find "${cleanPlace}" in Bengaluru.`
      );
    }

    // Use the first valid result within Bengaluru's approximate bounds.
    const validResult = data.find((item) => {
      const latitude = Number(item.lat);
      const longitude = Number(item.lon);

      return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= 12.75 &&
        latitude <= 13.15 &&
        longitude >= 77.35 &&
        longitude <= 77.85
      );
    });

    if (!validResult) {
      throw new Error(
        `Could not find a suitable result for "${cleanPlace}" in Bengaluru. Try a more specific locality name.`
      );
    }

    return {
      latitude: Number(validResult.lat),
      longitude: Number(validResult.lon),
    };
  })();

  geocodeCache.set(cacheKey, request);

  try {
    return await request;
  } catch (error) {
    geocodeCache.delete(cacheKey);
    throw error;
  }
}

/**
 * Get the appropriate ORS routing profile.
 */
function getRoutingProfile(mode: string): string {
  switch (mode) {
    case "walking":
      return "foot-walking";

    case "bike":
      return "cycling-regular";

    case "car":
    case "motorbike":
    case "bus":
    case "metro":
    case "train":
    default:
      return "driving-car";
  }
}

/**
 * Calculate route distance through the protected backend.
 */
export async function calculateDistance(
  source: Coordinates,
  destination: Coordinates,
  mode: string
): Promise<number> {
  const coordinates = [
    source.latitude,
    source.longitude,
    destination.latitude,
    destination.longitude,
  ];

  if (!coordinates.every(Number.isFinite)) {
    throw new Error("Invalid journey coordinates.");
  }

  const profile = getRoutingProfile(mode);

  const cacheKey = [
    source.latitude.toFixed(5),
    source.longitude.toFixed(5),
    destination.latitude.toFixed(5),
    destination.longitude.toFixed(5),
    profile,
  ].join("-");

  const cached = routeCache.get(cacheKey);
  if (cached) return cached;

  const request = (async () => {
    const response = await fetch(
      `${BACKEND_URL}/api/route-distance`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          start: [
            source.longitude,
            source.latitude,
          ],
          end: [
            destination.longitude,
            destination.latitude,
          ],
          profile,
        }),
      }
    );

    const data = await response.json() as
      | RouteResponse
      | { error?: string };

    if (!response.ok) {
      throw new Error(
        "error" in data && data.error
          ? data.error
          : "Unable to calculate the route. Please try again."
      );
    }

    if (
      !("distanceKm" in data) ||
      !Number.isFinite(data.distanceKm) ||
      data.distanceKm <= 0
    ) {
      throw new Error(
        "No valid route distance was returned."
      );
    }

    return data.distanceKm;
  })();

  routeCache.set(cacheKey, request);

  try {
    return await request;
  } catch (error) {
    routeCache.delete(cacheKey);
    throw error;
  }
}
