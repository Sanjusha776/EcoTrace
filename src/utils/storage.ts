import { openDB } from "idb";
import type { IDBPDatabase } from "idb";
import type { FootprintHistory } from "../types";

interface EcoTraceDB {
  footprints: {
    key: string;
    value: FootprintHistory;
  };
  settings: {
    key: string;
    value: {
      key: string;
      value: FootprintHistory | boolean;
    };
  };
}

const DB_NAME = "ecotrace-db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<EcoTraceDB>> | null = null;

const getDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<EcoTraceDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("footprints")) {
          db.createObjectStore("footprints", {
            keyPath: "date",
          });
        }

        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", {
            keyPath: "key",
          });
        }
      },
    });
  }

  return dbPromise;
};

// Retrieve all saved footprint records.
export const getHistory = async (): Promise<FootprintHistory[]> => {
  const db = await getDB();
  const history = await db.getAll("footprints");

  return history.sort((a, b) => b.date.localeCompare(a.date));
};

// Save footprint history.
export const saveHistory = async (
  history: FootprintHistory[],
): Promise<void> => {
  const db = await getDB();
  const tx = db.transaction("footprints", "readwrite");
  const store = tx.objectStore("footprints");

  const existingDates = await store.getAllKeys();
  const newDates = new Set(history.map((item) => item.date));

  for (const date of existingDates) {
    if (!newDates.has(String(date))) {
      await store.delete(date);
    }
  }

  for (const item of history) {
    await store.put(item);
  }

  await tx.done;
};

// Retrieve the latest calculated footprint.
export const getLatestFootprint =
  async (): Promise<FootprintHistory | null> => {
    const db = await getDB();
    const saved = await db.get("settings", "latest-footprint");

    return saved?.value as FootprintHistory | undefined ?? null;
  };

// Save the latest calculated footprint.
export const saveLatestFootprint = async (
  footprint: FootprintHistory | null,
): Promise<void> => {
  const db = await getDB();

  if (footprint) {
    await db.put("settings", {
      key: "latest-footprint",
      value: footprint,
    });
  } else {
    await db.delete("settings", "latest-footprint");
  }
};

// Migrate existing localStorage data into IndexedDB.
export const migrateLocalStorage = async (): Promise<void> => {
  const db = await getDB();

  const migration = await db.get("settings", "migration-complete");

  if (migration?.value === true) {
    return;
  }

  const savedHistory = localStorage.getItem("ecotrace-history");
  const savedFootprint = localStorage.getItem("ecotrace-footprint");

  const tx = db.transaction(
    ["footprints", "settings"],
    "readwrite",
  );

  if (savedHistory) {
    try {
      const parsed = JSON.parse(savedHistory);

      if (Array.isArray(parsed)) {
        for (const entry of parsed) {
          if (
            entry &&
            typeof entry.date === "string" &&
            typeof entry.total === "number"
          ) {
            await tx.objectStore("footprints").put(entry);
          }
        }
      }
    } catch {
      console.warn("Could not migrate saved footprint history.");
    }
  }

  if (savedFootprint) {
    try {
      const parsed = JSON.parse(savedFootprint);

      if (
        parsed &&
        typeof parsed.date === "string" &&
        typeof parsed.total === "number"
      ) {
        await tx.objectStore("settings").put({
          key: "latest-footprint",
          value: parsed,
        });
      }
    } catch {
      console.warn("Could not migrate the latest saved footprint.");
    }
  }

  await tx.objectStore("settings").put({
    key: "migration-complete",
    value: true,
  });

  await tx.done;
};