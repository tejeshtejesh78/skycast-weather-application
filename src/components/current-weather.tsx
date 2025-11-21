import { Card, CardContent } from "./ui/card";
import { ArrowDown, ArrowUp, Droplets, Wind } from "lucide-react";
import type { WeatherData, GeocodingResponse } from "@/api/types";
import { convertTemperatureC, convertWindMps, useSettings } from "@/context/SettingsContext";

interface CurrentWeatherProps {
  data: WeatherData;
  locationName?: GeocodingResponse;
}

export function CurrentWeather({ data, locationName }: CurrentWeatherProps) {
  const { temperatureUnit, windUnit } = useSettings();
  const {
    weather: [currentWeather],
    main: { temp, feels_like, temp_min, temp_max, humidity },
    wind: { speed },
  } = data;

  // Format temperature
  const formatTemp = (t: number) => `${convertTemperatureC(t, temperatureUnit)}°${temperatureUnit === "f" ? "F" : "C"}`;
  const formatWind = (s: number) => {
    const v = convertWindMps(s, windUnit);
    const unitLabel = windUnit === "kmh" ? "km/h" : windUnit === "mph" ? "mph" : "m/s";
    return `${v} ${unitLabel}`;
  };

  return (
    <Card className="overflow-hidden dark:hover:shadow-[0_0_10px_rgba(234,179,8,0.4)]
    hover:shadow-[0_0_10px_rgba(59,130,246,0.4)] bg-white/40 dark:bg-slate-900/30 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-lg">
      <CardContent className="p-3 sm:p-4 md:p-6">
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
          <div className="space-y-3 sm:space-y-4">
            <div className="space-y-2">
              <div className="flex items-center">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight" aria-label="Location">
                  {locationName?.name}
                </h2>
                {locationName?.state && (
                  <span className="text-xs sm:text-sm text-muted-foreground" aria-label="State">
                    , {locationName.state}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground" aria-label="Country">
                {locationName?.country}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <p className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter" aria-label={`Temperature: ${formatTemp(temp)}`}>
                {formatTemp(temp)}
              </p>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground" aria-label={`Feels like: ${formatTemp(feels_like)}`}>
                  Feels like {formatTemp(feels_like)}
                </p>
                <div className="flex gap-1 sm:gap-2 text-xs sm:text-sm font-medium" role="group" aria-label="Temperature range">
                  <span className="flex items-center gap-1 text-blue-500" aria-label={`Minimum temperature: ${formatTemp(temp_min)}`}>
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                    {formatTemp(temp_min)}
                  </span>
                  <span className="flex items-center gap-1 text-red-500" aria-label={`Maximum temperature: ${formatTemp(temp_max)}`}>
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                    {formatTemp(temp_max)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4" role="group" aria-label="Weather details">
              <div className="flex items-center gap-2" aria-label={`Humidity: ${humidity}%`}>
                <Droplets className="h-4 w-4 text-blue-500" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-xs sm:text-sm font-medium">Humidity</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">{humidity}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2" aria-label={`Wind speed: ${formatWind(speed)}`}>
                <Wind className="h-4 w-4 text-blue-500" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-xs sm:text-sm font-medium">Wind Speed</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">{formatWind(speed)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="relative flex aspect-square w-full max-w-[160px] sm:max-w-[200px] md:max-w-[240px] items-center justify-center">
              <img
                src={`https://openweathermap.org/img/wn/${currentWeather.icon}@4x.png`}
                alt={currentWeather.description}
                className="h-full w-full object-contain select-none outline-none focus:outline-none ring-0 dark:brightness-125 dark:contrast-110"
                draggable={false}
              />
              <div className="absolute bottom-0 text-center">
                <p className="text-xs sm:text-sm font-medium capitalize" aria-label={`Weather condition: ${currentWeather.description}`}>
                  {currentWeather.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}