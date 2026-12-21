
export type Activity = "transport" | "energy" | "food" | "waste";

export type Screen =
  | "splash"
  | "home"
  | "basic"
  | "activities"
  | "transport"
  | "energy"
  | "food"
  | "waste"
  | "loading"
  | "results"
  | "recommendations"
  | "weeklyReport"
  | "profile";

export interface UserData {
  ageGroup: string;
  location: string;
  householdSize: string;

  sourceLatitude: number | null;
  sourceLongitude: number | null;
  destinationLatitude: number | null;
  destinationLongitude: number | null;

  transport: string;
  distance: string;

  source: string;
  destination: string;
  distanceKm: number;
  tripsToday: number;

  fuelType: string;
  electricity: string;
  cooking: string;
  cookingUsage: string;
  cookingFuel: string;
  diet: string;
  meatFrequency: string;
  recycledToday: string;
  wasteBagsToday: string;

  fromStop: string;
  toStop: string;
  busRoute: string;
}

export interface FootprintHistory {
  date: string;
  activities: Activity[];
  total: number;
  transport: number;
  energy: number;
  food: number;
  waste: number;
  wasteKg: number;
}
