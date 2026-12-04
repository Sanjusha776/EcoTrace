
import type { UserData, Activity } from "../App";

// ==================================================
// ECOTRACE - CARBON CALCULATION ENGINE
// Emissions are measured in kg CO2e per day.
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

  return (
    (householdShare * GRID_EMISSION_FACTOR) / 30
  );
}

// ==================================================
// 4. COOKING EMISSIONS
// ==================================================

export const LPG_EMISSION_FACTOR = 2.98;

export const LPG_CYLINDER_KG = 14.2;

export const COOKING_APPLIANCE_POWER = {
  electric: 1.5,
  induction: 1.8,
} as const;

export const SOLID_FUEL_FACTORS = {
  wood: 1.83,
  coal: 2.42,
} as const;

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

  if (cooking === "lpg") {
    const monthlyLpgKg = usage * LPG_CYLINDER_KG;

    const monthlyEmissions =
      monthlyLpgKg * LPG_EMISSION_FACTOR;

    return monthlyEmissions / householdCount / 30;
  }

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
// 7. WASTE DISPOSAL EMISSIONS
// ==================================================

// One household waste bag is assumed to weigh 0.75 kg.
export const WASTE_BAG_WEIGHT_KG = 0.75;

// India-relevant landfill methane calculation assumptions.
// Based on India's national waste inventory and IPCC methodology.

export const WASTE_DOC = 0.11;
export const WASTE_DOC_DECOMPOSABLE = 0.5;
export const WASTE_METHANE_CORRECTION_FACTOR = 0.4;
export const WASTE_METHANE_FRACTION = 0.5;
export const WASTE_OXIDATION_FACTOR = 0;
export const WASTE_METHANE_RECOVERY = 0;

// Methane GWP over 100 years (IPCC AR5).
export const METHANE_GWP = 28;

// Simplified diversion assumption:
// If the user recycles, 35% of the reported waste is assumed
// to be diverted from landfill.
export const RECYCLING_DIVERSION_RATE = 0.35;

// Estimated eventual landfill methane emissions per kg of waste.
// This is the disposal impact attributed to the waste generated,
// not methane released immediately on the day of disposal.

export const LANDFILL_CO2E_FACTOR =
  WASTE_DOC *
  WASTE_DOC_DECOMPOSABLE *
  WASTE_METHANE_CORRECTION_FACTOR *
  WASTE_METHANE_FRACTION *
  (16 / 12) *
  (1 - WASTE_OXIDATION_FACTOR) *
  (1 - WASTE_METHANE_RECOVERY) *
  METHANE_GWP;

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

  return (
    householdWaste /
    getHouseholdCount(householdSize)
  );
}

// Calculate waste disposal emissions in kg CO2e.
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

    // Waste disposal emissions are now included.
    total: round(transport + energy + food + waste),
  };
}
