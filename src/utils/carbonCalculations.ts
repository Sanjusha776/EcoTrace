
import type { UserData, Activity } from "../App";

// ==================================================
// ECOTRACE - CARBON CALCULATION ENGINE
// Emissions are measured in kg CO2e per day.
// Waste is tracked separately in kg.
// ==================================================

// ==================================================
// 1. TRANSPORT EMISSION FACTORS
// ==================================================

export const FUEL_EMISSION_FACTORS = {
  petrol: 2.27,
  diesel: 2.64,
} as const;

export const VEHICLE_MILEAGE = {
  car: {
    petrol: 15,
    diesel: 18,
    hybrid: 20,
  },
  motorbike: {
    petrol: 45,
    diesel: 50,
    hybrid: 45,
  },
} as const;

export const GRID_EMISSION_FACTOR = 0.675;
// kg CO2e per kWh (provisional India grid factor)

export const EV_ELECTRICITY_USAGE = {
  car: 0.14,
  motorbike: 0.04,
} as const;

export const PUBLIC_TRANSPORT_FACTORS = {
  bus: 0.03675,
  metro: 0.024,
  train: 0.017,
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

  const mileage = VEHICLE_MILEAGE[mode][fuel];

  const factor =
    fuel === "hybrid"
      ? FUEL_EMISSION_FACTORS.petrol
      : FUEL_EMISSION_FACTORS[fuel];

  return (distanceKm / mileage) * factor;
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
  switch (size) {
    case "Just me":
      return 1;

    case "2 people":
      return 2;

    case "3–4 people":
      return 3.5;

    case "5+ people":
      return 5;

    default:
      return 1;
  }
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

// Approximate monthly electricity consumption in kWh.
// These are representative values for the selected ranges.

export const ELECTRICITY_USAGE = {
  low: 50,
  medium: 200,
  high: 350,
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

  // Convert monthly electricity emissions to daily emissions.
  return (
    (householdShare * GRID_EMISSION_FACTOR) / 30
  );
}

// ==================================================
// 4. COOKING EMISSIONS
// ==================================================

export const LPG_EMISSION_FACTOR = 2.98;
// kg CO2 per kg LPG (approximate direct combustion)

export const LPG_CYLINDER_KG = 14.2;

export const COOKING_APPLIANCE_POWER = {
  electric: 1.5,
  induction: 1.8,
} as const;

// Assumed average kW while operating.

export const SOLID_FUEL_FACTORS = {
  wood: 1.83,
  coal: 2.42,
} as const;

// Approximate direct combustion CO2 kg per kg fuel.
// Biogenic wood CO2 requires separate accounting.

export function calculateCookingEmissions(
  cooking: string,
  cookingUsage: string,
  cookingFuel: string,
  householdSize: string,
): number {
  const usage = validNumber(cookingUsage);

  if (usage <= 0) {
    return 0;
  }

  const householdCount = getHouseholdCount(householdSize);

  // LPG input is cylinders per month.
  if (cooking === "lpg") {
    const monthlyLpgKg = usage * LPG_CYLINDER_KG;

    const monthlyEmissions =
      monthlyLpgKg * LPG_EMISSION_FACTOR;

    return monthlyEmissions / householdCount / 30;
  }

  // Electric cooking input is hours per day.
  if (cooking === "electric" || cooking === "induction") {
    const power =
      COOKING_APPLIANCE_POWER[
        cooking as keyof typeof COOKING_APPLIANCE_POWER
      ];

    const dailyElectricity = usage * power;

    return (
      dailyElectricity *
      GRID_EMISSION_FACTOR /
      householdCount
    );
  }

  // Wood or coal input is kg per day.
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

// Approximate daily diet-category estimates.
// These are screening estimates, not measured food inventories.

export const DIET_EMISSION_FACTORS = {
  vegan: 0.8,
  vegetarian: 1.2,
  "non-veg": 1.8,
} as const;

export const MEAT_FREQUENCY_ADJUSTMENTS = {
  rarely: 0,
  often: 0.2,
  daily: 0.4,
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

  const adjustment =
    diet === "non-veg"
      ? MEAT_FREQUENCY_ADJUSTMENTS[
          meatFrequency as keyof typeof MEAT_FREQUENCY_ADJUSTMENTS
        ] ?? 0
      : 0;

  return base + adjustment;
}

// ==================================================
// 7. WASTE QUANTITY TRACKING
// ==================================================

// One household waste bag is assumed to weigh 0.75 kg.
// This is an estimate, not a measured weight.

export const WASTE_BAG_WEIGHT_KG = 0.75;

/**
 * Calculates estimated waste generated by the household.
 *
 * Example:
 * 2 bags × 0.75 kg = 1.5 kg waste
 *
 * Waste quantity is tracked separately.
 * It is NOT converted into CO2e.
 * Recycling does NOT reduce this quantity.
 */
export function calculateWasteKg(
  wasteBagsToday: string,
): number {
  const bags = Number(wasteBagsToday);

  if (!Number.isFinite(bags) || bags < 0) {
    return 0;
  }

  return bags * WASTE_BAG_WEIGHT_KG;
}

// ==================================================
// 8. COMBINED DAILY FOOTPRINT
// ==================================================

export interface DailyFootprint {
  total: number;
  transport: number;
  energy: number;
  food: number;

  // Kept as zero for compatibility with existing screens.
  // Waste is not currently assigned a CO2e value.
  waste: number;

  // Estimated physical waste generated, in kg.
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
    ? calculateWasteKg(userData.wasteBagsToday)
    : 0;

  const round = (value: number) =>
    Number(value.toFixed(2));

  return {
    transport: round(transport),
    energy: round(energy),
    food: round(food),

    // Waste is deliberately excluded from CO2e.
    waste: 0,

    wasteKg: round(wasteKg),

    // Only transport, energy and food contribute to this total.
    total: round(transport + energy + food),
  };
}
