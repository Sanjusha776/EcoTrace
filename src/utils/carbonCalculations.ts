
import type { UserData, Activity } from "../types";

// ==================================================
// ECOTRACE - CARBON CALCULATION ENGINE
// Daily emissions in kg CO2e (with mixed source boundaries).
// ==================================================

const DAYS_PER_MONTH = 30.4;

// ==================================================
// 1. TRANSPORT EMISSION FACTORS
// ==================================================

// India-specific research estimates.
// Road and rail values are primarily kg CO2 per vehicle-km
// or passenger-km, not complete lifecycle CO2e.

export const GRID_EMISSION_FACTOR = 0.675;

export const VEHICLE_EMISSION_FACTORS = {
  car: {
    petrol: 0.140,
    diesel: 0.126,
    hybrid: 0.103,
  },
  motorbike: {
    petrol: 0.035,
    // Diesel and hybrid motorbike values are not available.
    // Petrol motorbike factor is used as a disclosed proxy.
    diesel: 0.035,
    hybrid: 0.035,
  },
} as const;

export const EV_ELECTRICITY_USAGE = {
  car: 0.14,
  motorbike: 0.04,
} as const;

export const PUBLIC_TRANSPORT_FACTORS = {
  bus: 0.015,
  metro: 0.028,
  train: 0.008,
} as const;

export function calculateVehicleEmissions(
  mode: "car" | "motorbike",
  fuel: "petrol" | "diesel" | "hybrid" | "electric",
  distanceKm: number,
): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    return 0;
  }

  if (fuel === "electric") {
    return (
      distanceKm *
      EV_ELECTRICITY_USAGE[mode] *
      GRID_EMISSION_FACTOR
    );
  }

  return distanceKm * VEHICLE_EMISSION_FACTORS[mode][fuel];
}

export function calculateTransportEmissions(
  mode: string,
  distanceKm: number,
  fuel: string,
): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    return 0;
  }

  if (mode === "walking" || mode === "bike") {
    return 0;
  }

  if (mode === "car" || mode === "motorbike") {
    if (
      !["petrol", "diesel", "hybrid", "electric"].includes(fuel)
    ) {
      return 0;
    }

    return calculateVehicleEmissions(
      mode,
      fuel as "petrol" | "diesel" | "hybrid" | "electric",
      distanceKm,
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(
      PUBLIC_TRANSPORT_FACTORS,
      mode,
    )
  ) {
    return (
      distanceKm *
      PUBLIC_TRANSPORT_FACTORS[
        mode as keyof typeof PUBLIC_TRANSPORT_FACTORS
      ]
    );
  }

  return 0;
}

export function calculateDailyTransportEmissions(
  mode: string,
  distanceKm: number,
  tripsToday: number,
  fuel: string,
): number {
  if (!Number.isFinite(tripsToday) || tripsToday <= 0) {
    return 0;
  }

  return calculateTransportEmissions(
    mode,
    distanceKm * tripsToday,
    fuel,
  );
}

// ==================================================
// 2. HOUSEHOLD HELPERS
// ==================================================

function getHouseholdCount(size: string): number {
  const count = Number(size);

  if (
    Number.isInteger(count) &&
    count >= 1 &&
    count <= 20
  ) {
    return count;
  }

  return 1;
}

function validNumber(value: string): number {
  const number = Number(value);

  return Number.isFinite(number) && number > 0
    ? number
    : 0;
}

// ==================================================
// 3. ELECTRICITY EMISSIONS
// ==================================================

// Monthly household electricity usage estimates in kWh.
// These are range midpoints/assumptions, not exact readings.

export const ELECTRICITY_USAGE = {
  low: 50,
  medium: 200,
  high: 400,
} as const;

export function calculateElectricityEmissions(
  usage: string,
  householdSize: string,
): number {
  const monthlyUnits =
    ELECTRICITY_USAGE[
      usage as keyof typeof ELECTRICITY_USAGE
    ];

  if (!monthlyUnits) {
    return 0;
  }

  const householdShare =
    monthlyUnits / getHouseholdCount(householdSize);

  return (
    (householdShare * GRID_EMISSION_FACTOR) /
    DAYS_PER_MONTH
  );
}

// ==================================================
// 4. COOKING EMISSIONS
// ==================================================

export const LPG_EMISSION_FACTOR = 2.98;
export const LPG_CYLINDER_KG = 14.2;

// Research-derived estimate including upstream impacts
// and assumptions. Coal is treated as a wood-factor proxy.

export const SOLID_FUEL_FACTORS = {
  wood: 0.64,
  coal: 0.64,
} as const;

export function calculateCookingEmissions(
  cooking: string,
  cookingUsage: string,
  cookingFuel: string,
  householdSize: string,
): number {
  const householdCount = getHouseholdCount(householdSize);

  // Cooking electricity is already included in the
  // monthly household electricity estimate.
  // Avoid counting it twice.
  if (cooking === "electric" || cooking === "induction") {
    return 0;
  }

  const usage = validNumber(cookingUsage);

  if (usage <= 0) {
    return 0;
  }

  if (cooking === "lpg") {
    const monthlyLpgKg = usage * LPG_CYLINDER_KG;

    return (
      (monthlyLpgKg * LPG_EMISSION_FACTOR) /
      householdCount /
      DAYS_PER_MONTH
    );
  }

  if (cooking === "wood") {
    if (
      cookingFuel !== "wood" &&
      cookingFuel !== "coal"
    ) {
      return 0;
    }

    return (
      usage *
      SOLID_FUEL_FACTORS[
        cookingFuel as keyof typeof SOLID_FUEL_FACTORS
      ] /
      householdCount
    );
  }

  return 0;
}

// ==================================================
// 5. TOTAL HOME ENERGY EMISSIONS
// ==================================================

export function calculateDailyEnergyEmissions(
  userData: UserData,
): number {
  const electricity = calculateElectricityEmissions(
    userData.electricity,
    userData.householdSize,
  );

  const cooking = calculateCookingEmissions(
    userData.cooking,
    userData.cookingUsage,
    userData.cookingFuel,
    userData.householdSize,
  );

  return electricity + cooking;
}

// ==================================================
// 6. FOOD EMISSIONS
// ==================================================

// Daily kg CO2e per person.
// Research-based estimates and derived values.

export const DIET_EMISSION_FACTORS = {
  vegan: 1.2,
  vegetarian: 1.9,
  "non-veg": 1.9,
} as const;

export const MEAT_FREQUENCY_ADJUSTMENTS = {
  rarely: 0.1,
  often: 0.2,
  daily: 0.8,
} as const;

export function calculateFoodEmissions(
  diet: string,
  meatFrequency: string,
): number {
  if (
    !Object.prototype.hasOwnProperty.call(
      DIET_EMISSION_FACTORS,
      diet,
    )
  ) {
    return 0;
  }

  const base =
    DIET_EMISSION_FACTORS[
      diet as keyof typeof DIET_EMISSION_FACTORS
    ];

  if (diet !== "non-veg") {
    return base;
  }

  const adjustment =
    MEAT_FREQUENCY_ADJUSTMENTS[
      meatFrequency as keyof typeof MEAT_FREQUENCY_ADJUSTMENTS
    ];

  return adjustment === undefined ? 0 : base + adjustment;
}

// ==================================================
// 7. WASTE DISPOSAL EMISSIONS
// ==================================================

export const WASTE_BAG_WEIGHT_KG = 0.75;

// Research-based lower-end landfill factor.
export const LANDFILL_CO2E_FACTOR = 0.60;

// Assumption: 20% of waste is diverted when recycling is selected.
export const RECYCLING_DIVERSION_RATE = 0.20;

// Calculate individual share of household waste in kg.
export function calculateWasteKg(
  wasteBagsToday: string,
  householdSize: string,
): number {
  const bags = Number(wasteBagsToday);

  if (!Number.isFinite(bags) || bags < 0) {
    return 0;
  }

  const householdWaste =
    bags * WASTE_BAG_WEIGHT_KG;

  return householdWaste / getHouseholdCount(householdSize);
}

// Calculate daily waste disposal emissions in kg CO2e.
export function calculateWasteEmissions(
  wasteBagsToday: string,
  recycledToday: string,
  householdSize: string,
): number {
  const individualWasteKg = calculateWasteKg(
    wasteBagsToday,
    householdSize,
  );

  const recyclingDiversion =
    recycledToday === "yes"
      ? RECYCLING_DIVERSION_RATE
      : 0;

  const wasteSentToLandfill =
    individualWasteKg * (1 - recyclingDiversion);

  return wasteSentToLandfill * LANDFILL_CO2E_FACTOR;
}

// ==================================================
// 8. COMBINED DAILY FOOTPRINT
// ==================================================

export interface DailyFootprint {
  total: number;
  transport: number;
  energy: number;
  food: number;
  waste: number;
  wasteKg: number;
}

export function calculateDailyFootprint(
  userData: UserData,
  activities: Activity[],
): DailyFootprint {
  const transport = activities.includes("transport")
    ? calculateDailyTransportEmissions(
        userData.transport,
        userData.distanceKm,
        userData.tripsToday,
        userData.fuelType,
      )
    : 0;

  const energy = activities.includes("energy")
    ? calculateDailyEnergyEmissions(userData)
    : 0;

  const food = activities.includes("food")
    ? calculateFoodEmissions(
        userData.diet,
        userData.meatFrequency,
      )
    : 0;

  const wasteKg = activities.includes("waste")
    ? calculateWasteKg(
        userData.wasteBagsToday,
        userData.householdSize,
      )
    : 0;

  const waste = activities.includes("waste")
    ? calculateWasteEmissions(
        userData.wasteBagsToday,
        userData.recycledToday,
        userData.householdSize,
      )
    : 0;

  const round = (value: number) =>
    Number(value.toFixed(2));

  return {
    transport: round(transport),
    energy: round(energy),
    food: round(food),
    waste: round(waste),
    wasteKg: round(wasteKg),
    total: round(transport + energy + food + waste),
  };
}
