import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase";
import { useAuth } from "@/context/AuthContext";

type TemperatureUnit = "c" | "f";
type WindUnit = "mps" | "kmh" | "mph";
type TimeFormat = "24h" | "12h";

interface Settings {
  temperatureUnit: TemperatureUnit;
  windUnit: WindUnit;
  timeFormat: TimeFormat;
}

interface SettingsContextType extends Settings {
  setTemperatureUnit: (u: TemperatureUnit) => void;
  setWindUnit: (u: WindUnit) => void;
  setTimeFormat: (f: TimeFormat) => void;
  loading: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  temperatureUnit: "c",
  windUnit: "mps",
  timeFormat: "24h",
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);

  // Real-time Firestore settings sync
  useEffect(() => {
    if (!user) {
      setSettings(DEFAULT_SETTINGS);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ref = doc(db, 'users', user.uid, 'data', 'settings');
    const unsub = onSnapshot(ref, snap => {
      if (snap.exists()) {
        setSettings({ ...DEFAULT_SETTINGS, ...snap.data() });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
      setLoading(false);
    });
    return unsub;
  }, [user]);

  // Write a settings patch to Firestore
  const patchSettings = async (patch: Partial<Settings>) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid, 'data', 'settings');
    await setDoc(ref, patch, { merge: true });
  };

  const value = useMemo<SettingsContextType>(() => ({
    ...settings,
    loading,
    setTemperatureUnit: (u) => { setSettings(s => ({ ...s, temperatureUnit: u })); patchSettings({ temperatureUnit: u }); },
    setWindUnit: (u) => { setSettings(s => ({ ...s, windUnit: u })); patchSettings({ windUnit: u }); },
    setTimeFormat: (f) => { setSettings(s => ({ ...s, timeFormat: f })); patchSettings({ timeFormat: f }); },
  }), [settings, loading, user]);

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

export function convertTemperatureC(valueCelsius: number, unit: TemperatureUnit) {
  if (unit === "f") return Math.round((valueCelsius * 9) / 5 + 32);
  return Math.round(valueCelsius);
}

export function convertWindMps(valueMps: number, unit: WindUnit) {
  switch (unit) {
    case "kmh":
      return +(valueMps * 3.6).toFixed(1);
    case "mph":
      return +(valueMps * 2.236936).toFixed(1);
    default:
      return +valueMps.toFixed(1);
  }
}

