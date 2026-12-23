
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

import {
  migrateLocalStorage,
  getHistory,
  saveHistory,
  getLatestFootprint,
  saveLatestFootprint,
} from "./utils/storage";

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

  // Latest calculated footprint.
  const [footprint, setFootprint] =
    useState<FootprintHistory | null>(null);

  const [selectedActivities, setSelectedActivities] =
    useState<Activity[]>([]);

  const [entryDate, setEntryDate] = useState(getTodayDate);

  // Saved footprint history.
  const [history, setHistory] =
    useState<FootprintHistory[]>([]);

  // Indicates whether IndexedDB data has finished loading.
  const [storageReady, setStorageReady] = useState(false);

  // Migrate existing localStorage data and load IndexedDB data.
  useEffect(() => {
    const initializeStorage = async () => {
      try {
        // Migrate old localStorage data before loading IndexedDB.
        await migrateLocalStorage();

        const [savedHistory, savedFootprint] = await Promise.all([
          getHistory(),
          getLatestFootprint(),
        ]);

        setHistory(savedHistory);
        setFootprint(savedFootprint);
      } catch (error) {
        console.error("Could not initialize IndexedDB:", error);
      } finally {
        setStorageReady(true);
      }
    };

    initializeStorage();
  }, []);

  // Save history whenever it changes.
  useEffect(() => {
    if (!storageReady) return;

    saveHistory(history).catch((error) => {
      console.error("Could not save footprint history:", error);
    });
  }, [history, storageReady]);

  // Save the latest footprint whenever it changes.
  useEffect(() => {
    if (!storageReady) return;

    saveLatestFootprint(footprint).catch((error) => {
      console.error("Could not save the latest footprint:", error);
    });
  }, [footprint, storageReady]);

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

  const activityScreens: Activity[] = [
    "transport",
    "energy",
    "food",
    "waste",
  ];

  const activeFlow = activityScreens.filter((activity) =>
    selectedActivities.includes(activity)
  );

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

    // Replace an existing entry for the same date.
    // Keep the newest entries first and retain a maximum of 7.
    setHistory((current) =>
      [result, ...current.filter((item) => item.date !== result.date)]
        .sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        )
        .slice(0, 7)
    );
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
            <WeeklyReportScreen
              history={history}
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
