
import { useState } from "react";

import SplashScreen from "./screens/SplashScreen";
import HomeScreen from "./screens/HomeScreen";
import BasicInfoScreen from "./screens/BasicInfoScreen";
import TransportScreen from "./screens/TransportScreen";
import EnergyScreen from "./screens/EnergyScreen";
import FoodScreen from "./screens/FoodScreen";
import WasteScreen from "./screens/WasteScreen";
import LoadingScreen from "./screens/LoadingScreen";
import ResultsScreen from "./screens/ResultsScreen";
import RecommendationsScreen from "./screens/RecommendationsScreen";
import ProfileScreen from "./screens/ProfileScreen";
import ActivitiesScreen from "./screens/ActivitiesScreen";
import BottomNav from "./components/BottomNav";

import { calculateDailyFootprint } from "./utils/carbonCalculations";

export type Activity =
  | "transport"
  | "energy"
  | "food"
  | "waste";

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

  // Total carbon emissions in kg CO2e.
  total: number;

  transport: number;
  energy: number;
  food: number;

  // Kept for compatibility with existing components.
  // This is NOT a waste-emissions value.
  // It will remain zero.
  waste: number;

  // Estimated physical waste generated in kg.
  wasteKg: number;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");

  const [userData, setUserData] = useState<UserData>({
    ageGroup: "",
    location: "",
    householdSize: "",

    sourceLatitude: null,
    sourceLongitude: null,
    destinationLatitude: null,
    destinationLongitude: null,

    transport: "",
    distance: "",

    source: "",
    destination: "",
    distanceKm: 0,
    tripsToday: 1,

    fuelType: "",

    electricity: "",
    cooking: "",
    cookingUsage: "",
    cookingFuel: "",

    diet: "",
    meatFrequency: "",

    recycledToday: "",
    wasteBagsToday: "",

    fromStop: "",
    toStop: "",
    busRoute: "",
  });

  const [footprint, setFootprint] =
    useState<FootprintHistory | null>(null);

  const [selectedActivities, setSelectedActivities] =
    useState<Activity[]>([]);

  const [entryDate, setEntryDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );

  const [history, setHistory] = useState<FootprintHistory[]>([
    {
      date: "16 September",
      activities: ["transport", "food"],
      total: 3,
      transport: 1.9,
      energy: 0,
      food: 1.1,
      waste: 0,
      wasteKg: 0,
    },
    {
      date: "15 September",
      activities: ["energy", "food", "waste"],
      // The old demo value included waste emissions.
      // The corrected example excludes waste from CO2e.
      total: 2.7,
      transport: 0,
      energy: 1.5,
      food: 1.2,
      waste: 0,
      wasteKg: 0,
    },
  ]);

  const navScreens: Screen[] = [
    "home",
    "results",
    "recommendations",
    "profile",
  ];

  const showNav = navScreens.includes(screen);

  const navigate = (s: Screen) => {
    setScreen(s);
  };

  const activityScreens: Activity[] = [
    "transport",
    "energy",
    "food",
    "waste",
  ];

  const activeFlow = activityScreens.filter((activity) =>
    selectedActivities.includes(activity),
  );

  const formattedEntryDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
  }).format(new Date(`${entryDate}T12:00:00`));

  const calculateFootprint = (
    activities: Activity[] = selectedActivities,
  ) => {
    const calculated = calculateDailyFootprint(
      userData,
      activities,
    );

    const result: FootprintHistory = {
      date: formattedEntryDate,
      activities,

      total: calculated.total,

      transport: calculated.transport,
      energy: calculated.energy,
      food: calculated.food,

      // Waste does not contribute to CO2e.
      waste: 0,

      // Waste is tracked separately in kilograms.
      wasteKg: calculated.wasteKg,
    };

    setFootprint(result);

    setHistory((current) => [
      result,
      ...current.slice(0, 6),
    ]);
  };

  const getFlowProps = (activity: Activity) => {
    const index = activeFlow.indexOf(activity);

    return {
      step: index + 1,
      total: activeFlow.length,

      onBack: () =>
        navigate(
          index === 0
            ? "activities"
            : activeFlow[index - 1],
        ),

      onContinue: () => {
        if (index < activeFlow.length - 1) {
          navigate(activeFlow[index + 1]);
        } else {
          calculateFootprint();

          navigate("loading");

          setTimeout(() => {
            navigate("results");
          }, 2200);
        }
      },
    };
  };

  const startSelectedFlow = () => {
    if (activeFlow.length) {
      navigate(activeFlow[0]);
    }
  };

  const finishEmptyDay = () => {
    calculateFootprint([]);
    navigate("home");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        backgroundColor: "#fff5f8",
      }}
    >
      {/* PHONE FRAME */}
      <div
        className="relative"
        style={{
          width: "390px",
          height: "844px",
          borderRadius: "40px",
          boxShadow:
            "0 32px 80px rgba(247, 69, 126, 0.18), 0 4px 20px rgba(0,0,0,0.08)",
          background: "#fff5f8",
          fontFamily: "'Poppins', sans-serif",
          overflow: "hidden",
        }}
      >
        {/* SINGLE SCROLL CONTAINER */}
        <div
          className="w-full h-full scrollbar-hide"
          style={{
            overflowY: "auto",
            overflowX: "hidden",
            boxSizing: "border-box",
            paddingBottom: showNav ? "100px" : "0px",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {screen === "splash" && (
            <SplashScreen navigate={navigate} />
          )}

          {screen === "home" && (
            <HomeScreen
              navigate={navigate}
              footprint={footprint}
            />
          )}

          {screen === "activities" && (
            <ActivitiesScreen
              navigate={navigate}
              selected={selectedActivities}
              setSelected={setSelectedActivities}
              entryDate={entryDate}
              setEntryDate={setEntryDate}
              onContinue={startSelectedFlow}
              onFinishEmpty={finishEmptyDay}
            />
          )}

          {screen === "basic" && (
            <BasicInfoScreen
              navigate={navigate}
              userData={userData}
              setUserData={setUserData}
            />
          )}

          {screen === "transport" && (
            <TransportScreen
              userData={userData}
              setUserData={setUserData}
              {...getFlowProps("transport")}
            />
          )}

          {screen === "energy" && (
            <EnergyScreen
              userData={userData}
              setUserData={setUserData}
              {...getFlowProps("energy")}
            />
          )}

          {screen === "food" && (
            <FoodScreen
              userData={userData}
              setUserData={setUserData}
              {...getFlowProps("food")}
            />
          )}

          {screen === "waste" && (
            <WasteScreen
              userData={userData}
              setUserData={setUserData}
              {...getFlowProps("waste")}
            />
          )}

          {screen === "loading" && (
            <LoadingScreen activities={selectedActivities} />
          )}

          {screen === "results" && footprint && (
            <ResultsScreen
              navigate={navigate}
              footprint={footprint}
              userData={userData}
            />
          )}

          {screen === "results" && !footprint && (
            <HomeScreen
              navigate={navigate}
              footprint={null}
            />
          )}

          {screen === "recommendations" && (
            <RecommendationsScreen
              navigate={navigate}
              footprint={footprint}
              userData={userData}
            />
          )}

          {screen === "profile" && (
            <ProfileScreen
              navigate={navigate}
              history={history}
              userData={userData}
            />
          )}
        </div>

        {/* FIXED BOTTOM NAV */}
        {showNav && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 50,
            }}
          >
            <BottomNav
              screen={screen}
              navigate={navigate}
            />
          </div>
        )}
      </div>
    </div>
  );
}
