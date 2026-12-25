
const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  `https://${window.location.hostname}:3001`
).replace(/\/$/, "");
export interface WalkingRoute {
  distanceKm: number;
  durationMinutes: number | null;
}

// Cache successful routes and in-progress requests.
const routeCache = new Map<string, Promise<WalkingRoute | null>>();

// Allow a maximum of 2 ORS requests at the same time.
const MAX_CONCURRENT_REQUESTS = 2;

let activeRequests = 0;
const waitingRequests: Array<() => void> = [];

// Wait until a request slot is available.
async function acquireRequestSlot(): Promise<void> {
  if (activeRequests < MAX_CONCURRENT_REQUESTS) {
    activeRequests++;
    return;
  }

  await new Promise<void>((resolve) => {
    waitingRequests.push(resolve);
  });
}

// Release a slot and allow the next waiting request to start.
function releaseRequestSlot(): void {
  const nextRequest = waitingRequests.shift();

  if (nextRequest) {
    // Transfer the existing slot to the next request.
    nextRequest();
  } else {
    activeRequests--;
  }
}

function makeCacheKey(
  startLat: number,
  startLon: number,
  endLat: number,
  endLon: number
): string {
  return [
    startLat,
    startLon,
    endLat,
    endLon,
  ]
    .map((value) => value.toFixed(5))
    .join(",");
}

export async function getWalkingRoute(
  startLatitude: number,
  startLongitude: number,
  endLatitude: number,
  endLongitude: number
): Promise<WalkingRoute | null> {
  const coordinates = [
    startLatitude,
    startLongitude,
    endLatitude,
    endLongitude,
  ];

  if (!coordinates.every(Number.isFinite)) {
    return null;
  }

  const cacheKey = makeCacheKey(
    startLatitude,
    startLongitude,
    endLatitude,
    endLongitude
  );

  // Reuse cached or already-running requests.
  const cached = routeCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  const request = (async (): Promise<WalkingRoute | null> => {
    // Wait if the maximum number of requests is already running.
    await acquireRequestSlot();

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/walking-distance`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            start: [startLongitude, startLatitude],
            end: [endLongitude, endLatitude],
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        console.error(
          "Walking distance backend error:",
          response.status,
          errorData.error
        );

        return null;
      }

      const data: { distanceKm?: number } = await response.json();

      if (
        typeof data.distanceKm !== "number" ||
        !Number.isFinite(data.distanceKm)
      ) {
        return null;
      }

      return {
        distanceKm: Number(data.distanceKm.toFixed(2)),
        durationMinutes: null,
      };
    } catch (error) {
      console.error("Walking distance request failed:", error);
      return null;
    } finally {
      // Always release the slot, even if the request fails.
      releaseRequestSlot();
    }
  })();

  routeCache.set(cacheKey, request);

  const result = await request;

  // Allow unsuccessful requests to be retried.
  if (!result) {
    routeCache.delete(cacheKey);
  }

  return result;
}

// Convenience function when only distance is needed.
export async function getWalkingDistance(
  startLatitude: number,
  startLongitude: number,
  endLatitude: number,
  endLongitude: number
): Promise<number | null> {
  const route = await getWalkingRoute(
    startLatitude,
    startLongitude,
    endLatitude,
    endLongitude
  );

  return route?.distanceKm ?? null;
}
