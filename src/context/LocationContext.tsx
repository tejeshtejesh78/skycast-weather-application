import { createContext, useContext, useState, type ReactNode } from "react";

interface Coordinates {
  lat: number;
  lon: number;
}

export interface LocationState extends Coordinates {
  cityName?: string;
  timezoneOffset?: number; // seconds from UTC
}

interface LocationContextType {
  location: LocationState | null;
  setLocation: (coords: LocationState | null | ((prev: LocationState | null) => LocationState | null)) => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const [location, setLocation] = useState<LocationState | null>(null);

  return (
    <LocationContext.Provider value={{ location, setLocation }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within LocationProvider");
  }
  return context;
};

