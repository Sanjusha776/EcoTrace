
import { useState, useEffect } from "react";

import WeeklyReportScreen from "./screens/WeeklyReportScreen";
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

import type {
  Activity,
  Screen,
  UserData,
  FootprintHistory,
} from "./types";

// Get today's date in local time.
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Safely retrieve saved history from localStorage.
const getSavedHistory = (): FootprintHistory[] => {
  try {
    const saved = localStorage.getItem("ecotrace-history");

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (entry): entry is FootprintHistory =>
          entry &&
          typeof entry.date === "string" &&
          !Number.isNaN(Date.parse(entry.date)) &&
          typeof entry.total === "number"
      )
      .sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime()
      );
  } catch {
    return [];
  }
};

// Restore the latest footprint.
const getSavedFootprint = (): FootprintHistory | null => {
  try {
    const saved = localStorage.getItem("ecotrace-footprint");

    if (!saved) return null;

    return JSON.parse(saved) as FootprintHistory;
  } catch {
    return null;
  }
};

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

  // Restore the latest footprint after refreshing.
  const [footprint, setFootprint] =
    useState<FootprintHistory | null>(() => getSavedFootprint());

  const [selectedActivities, setSelectedActivities] =
    useState<Activity[]>([]);

  const [entryDate, setEntryDate] = useState(getTodayDate);

  // Restore all saved historical records.
  const [history, setHistory] =
    useState<FootprintHistory[]>(() => getSavedHistory());

  // Automatically save complete history whenever it changes.
  useEffect(() => {
    try {
      localStorage.setItem(
        "ecotrace-history",
        JSON.stringify(history)
      );
    } catch (error) {
      console.error("Unable to save footprint history:", error);
    }
  }, [history]);

  // Automatically save the latest footprint.
  useEffect(() => {
    try {
      if (footprint) {
        localStorage.setItem(
          "ecotrace-footprint",
          JSON.stringify(footprint)
        );
      } else {
        localStorage.removeItem("ecotrace-footprint");
      }
    } catch (error) {
      console.error("Unable to save latest footprint:", error);
    }
  }, [footprint]);

  // Screens that display the bottom navigation.
  const navScreens: Screen[] = [
    "home",
    "results",
    "weeklyReport",
    "profile",
  ];

  const showNav = navScreens.includes(screen);

  const navigate = (s: Screen) => {
    setScreen(s);
  };

  // Activity flow order.
  const activityScreens: Activity[] = [
    "transport",
    "energy",
    "food",
    "waste",
  ];

  const activeFlow = activityScreens.filter((activity) =>
    selectedActivities.includes(activity)
  );

  // Navigation and calculation for each activity screen.
  const getFlowProps = (activity: Activity) => {
    const index = activeFlow.indexOf(activity);

    return {
      step: index + 1,
      total: activeFlow.length,

      onBack: () =>
        navigate(index === 0 ? "activities" : activeFlow[index - 1]),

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

  // Calculate and save the daily carbon footprint.
  const calculateFootprint = (
    activities: Activity[] = selectedActivities
  ) => {
    const calculated = calculateDailyFootprint(
      userData,
      activities
    );

    const result: FootprintHistory = {
      date: entryDate,
      activities,
      total: calculated.total,
      transport: calculated.transport,
      energy: calculated.energy,
      food: calculated.food,
      waste: calculated.waste,
      wasteKg: calculated.wasteKg,
    };

    setFootprint(result);

    // Add the record without deleting older history.
    // If the same date is calculated again, update that date's record.
    setHistory((current) => {
      const updatedHistory = [
        ...current.filter((item) => item.date !== result.date),
        result,
      ];

      return updatedHistory.sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime()
      );
    });
  };

  // Start the selected activity flow.
  const startSelectedFlow = () => {
    if (activeFlow.length) {
      navigate(activeFlow[0]);
    }
  };

  // Save a day with no selected activities.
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
      <div
        className="relative"
        style={{
          width: "390px",
          height: "100dvh",
          minHeight: "844px",
          maxHeight: "100dvh",
          borderRadius: "40px",
          boxShadow:
            "0 32px 80px rgba(247, 69, 126, 0.18), 0 4px 20px rgba(0,0,0,0.08)",
          background: "#fff5f8",
          fontFamily: "'Poppins', sans-serif",
          overflow: "hidden",
        }}
      >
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
              energySelected={selectedActivities.includes("energy")}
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

          {screen === "weeklyReport" && (
            <WeeklyReportScreen history={history} />
          )}

          {screen === "profile" && (
            <ProfileScreen
              navigate={navigate}
              history={history}
              userData={userData}
            />
          )}
        </div>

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
