
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import https from "node:https";
import fs from "node:fs";

dotenv.config({ path: "server/.env" });

const app = express();
const PORT = process.env.PORT || 3001;

// =====================================================
// HTTPS CERTIFICATES
// =====================================================

const httpsOptions = {
  key: fs.readFileSync("./192.168.1.5+2-key.pem"),
  cert: fs.readFileSync("./192.168.1.5+2.pem"),
};

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());
app.use(express.json());

// =====================================================
// BACKEND STATUS
// =====================================================

app.get("/", (req, res) => {
  res.json({
    message: "EcoTrace backend is running securely!",
  });
});

// =====================================================
// ORS CONFIGURATION
// =====================================================

const ORS_BASE_URL =
  "https://api.heigit.org/openrouteservice/v2/directions";

const ALLOWED_PROFILES = [
  "driving-car",
  "foot-walking",
  "cycling-regular",
];

// =====================================================
// COORDINATE VALIDATION
// =====================================================

function validCoordinates(coords) {
  return (
    Array.isArray(coords) &&
    coords.length === 2 &&
    coords.every(
      (value) =>
        typeof value === "number" &&
        Number.isFinite(value)
    ) &&
    coords[0] >= -180 &&
    coords[0] <= 180 &&
    coords[1] >= -90 &&
    coords[1] <= 90
  );
}

// =====================================================
// COMMON ORS REQUEST HANDLER
// =====================================================

async function getORSResponse(profile, coordinates) {
  if (!process.env.ORS_API_KEY) {
    throw new Error("ORS API key is not configured.");
  }

  const url = `${ORS_BASE_URL}/${profile}`;

  const orsResponse = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: process.env.ORS_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      coordinates,
    }),
  });

  const responseText = await orsResponse.text();

  console.log("ORS Status:", orsResponse.status);

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    console.error(
      "ORS returned non-JSON response:",
      responseText.slice(0, 1000)
    );

    throw new Error(
      `ORS returned an invalid response (HTTP ${orsResponse.status}).`
    );
  }

  if (!orsResponse.ok) {
    console.error("ORS API error:", data);

    throw new Error(
      data.error?.message ||
      data.message ||
      `ORS request failed with status ${orsResponse.status}.`
    );
  }

  return data;
}

// =====================================================
// ROUTE DISTANCE
// =====================================================

app.post("/api/route-distance", async (req, res) => {
  try {
    const { start, end, profile } = req.body;

    if (
      !validCoordinates(start) ||
      !validCoordinates(end)
    ) {
      return res.status(400).json({
        error:
          "Invalid coordinates. Expected [longitude, latitude].",
      });
    }

    if (!ALLOWED_PROFILES.includes(profile)) {
      return res.status(400).json({
        error: "Unsupported routing profile.",
      });
    }

    const data = await getORSResponse(
      profile,
      [start, end]
    );

    const summary = data.routes?.[0]?.summary;

    if (
      !summary ||
      !Number.isFinite(summary.distance) ||
      !Number.isFinite(summary.duration)
    ) {
      console.error(
        "Unexpected ORS response:",
        JSON.stringify(data, null, 2)
      );

      return res.status(502).json({
        error: "ORS returned no usable route distance.",
      });
    }

    return res.json({
      distanceKm: Number(
        (summary.distance / 1000).toFixed(2)
      ),

      durationMinutes: Math.round(
        summary.duration / 60
      ),
    });

  } catch (error) {
    console.error("Route calculation error:", error);

    return res.status(502).json({
      error:
        error.message || "Unable to calculate the route.",
    });
  }
});

// =====================================================
// WALKING DISTANCE FOR BMTC AND METRO
// =====================================================

app.post("/api/walking-distance", async (req, res) => {
  try {
    const { start, end } = req.body;

    if (
      !validCoordinates(start) ||
      !validCoordinates(end)
    ) {
      return res.status(400).json({
        error: "Invalid coordinates.",
      });
    }

    const data = await getORSResponse(
      "foot-walking",
      [start, end]
    );

    const distance =
      data.routes?.[0]?.summary?.distance;

    if (
      typeof distance !== "number" ||
      !Number.isFinite(distance)
    ) {
      console.error(
        "Unexpected walking response:",
        JSON.stringify(data, null, 2)
      );

      return res.status(502).json({
        error: "Walking distance unavailable.",
      });
    }

    return res.json({
      distanceKm: Number(
        (distance / 1000).toFixed(2)
      ),
    });

  } catch (error) {
    console.error("Walking distance error:", error);

    return res.status(502).json({
      error:
        error.message || "Unable to calculate walking distance.",
    });
  }
});

// =====================================================
// START HTTPS SERVER
// =====================================================

https.createServer(httpsOptions, app).listen(PORT, "0.0.0.0", () => {
  console.log(
    `EcoTrace HTTPS backend running at https://192.168.1.5:${PORT}`
  );

  console.log("ORS endpoint:", ORS_BASE_URL);
});
