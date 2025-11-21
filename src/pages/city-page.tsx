import { useParams, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useWeatherQuery, useForecastQuery, useUVIndexQuery } from "@/hooks/use-weather";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { useLocation, type LocationState } from "@/context/LocationContext";
import { CurrentWeather } from "../components/current-weather";
import { HourlyTemperature } from "../components/hourly-temprature";
import { WeatherDetails } from "../components/weather-details";
import { WeatherForecast } from "../components/weather-forecast";
import WeatherSkeleton from "../components/loading-skeleton";
import { FavoriteButton } from "@/components/favorite-button";

export function CityPage() {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const lat = parseFloat(searchParams.get("lat") || "0");
  const lon = parseFloat(searchParams.get("lon") || "0");

  const coordinates = { lat, lon };
  const { setLocation } = useLocation();

  const weatherQuery = useWeatherQuery(coordinates);
  const forecastQuery = useForecastQuery(coordinates);
  const uviQuery = useUVIndexQuery(coordinates);

  // Update location context when coordinates change
  useEffect(() => {
    setLocation({ lat, lon, cityName: params.cityName });
  }, [lat, lon, params.cityName, setLocation]);

  // Update timezone offset when weather data is available
  useEffect(() => {
    if (weatherQuery.data?.timezone !== undefined) {
      setLocation((prev: LocationState | null) => prev ? { ...prev, timezoneOffset: weatherQuery.data!.timezone } : { ...coordinates, cityName: params.cityName, timezoneOffset: weatherQuery.data!.timezone });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weatherQuery.data?.timezone]);

  if (weatherQuery.error || forecastQuery.error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Failed to load weather data. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  if (!weatherQuery.data || !forecastQuery.data || !params.cityName) {
    return <WeatherSkeleton />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
          {params.cityName}, {weatherQuery.data.sys.country}
        </h1>
        <div className="flex gap-2">
          <FavoriteButton
            data={{ ...weatherQuery.data, name: params.cityName }}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:gap-5 lg:gap-6">
        {/* Top section: Current Weather + Hourly Temperature */}
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-5 xl:gap-6">
          <CurrentWeather data={weatherQuery.data} />
          <HourlyTemperature data={forecastQuery.data} />
        </div>
        
        {/* Bottom section: Weather Details + Forecast - Full width on large screens */}
        <div className="grid gap-4 sm:gap-5 lg:gap-6 grid-cols-1">
          <WeatherDetails data={weatherQuery.data} uvi={uviQuery.data} />
          <WeatherForecast data={forecastQuery.data} />
        </div>
      </div>
    </div>
  );
}