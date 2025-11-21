import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ArrowDown, ArrowUp, Droplets, Wind } from "lucide-react";
import { format } from "date-fns";
import type { ForecastData } from "@/api/types";
import { useSettings, convertTemperatureC, convertWindMps } from "@/context/SettingsContext";

interface WeatherForecastProps {
  data: ForecastData;
}

interface DailyForecast {
  date: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  wind: number;
  weather: {
    id: number;
    main: string;
    description: string;
    icon: string;
  };
}

export function WeatherForecast({ data }: WeatherForecastProps) {
  const { temperatureUnit, windUnit } = useSettings();
  // Group forecast by day and get daily min/max
  const dailyForecasts = data.list.reduce((acc, forecast) => {
    const date = format(new Date(forecast.dt * 1000), "yyyy-MM-dd");

    if (!acc[date]) {
      acc[date] = {
        temp_min: forecast.main.temp_min,
        temp_max: forecast.main.temp_max,
        humidity: forecast.main.humidity,
        wind: forecast.wind.speed,
        weather: forecast.weather[0],
        date: forecast.dt,
      };
    } else {
      acc[date].temp_min = Math.min(acc[date].temp_min, forecast.main.temp_min);
      acc[date].temp_max = Math.max(acc[date].temp_max, forecast.main.temp_max);
    }

    return acc;
  }, {} as Record<string, DailyForecast>);

  // Get next 5 days
  const nextDays = Object.values(dailyForecasts).slice(1, 6);

  // Format temperature
  const formatTemp = (temp: number) => `${convertTemperatureC(temp, temperatureUnit)}°`;
  const formatWind = (mps: number) => {
    const v = convertWindMps(mps, windUnit);
    const unitLabel = windUnit === "kmh" ? "km/h" : windUnit === "mph" ? "mph" : "m/s";
    return `${v}${unitLabel}`;
  };

  return (
    <Card className="dark:hover:shadow-[0_0_10px_rgba(234,179,8,0.4)] 
    hover:shadow-[0_0_10px_rgba(59,130,246,0.4)] bg-white/40 dark:bg-slate-900/30 border border-white/20 dark:border-white/10 shadow-lg">
      <CardHeader>
        <CardTitle>5-Day Forecast</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:gap-4 lg:gap-5">
          {nextDays.map((day) => (
            <div
              key={day.date}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 items-center gap-2 sm:gap-3 lg:gap-4 rounded-lg border p-3 sm:p-4 lg:p-5 bg-white/30 dark:bg-slate-900/20 
              dark:hover:shadow-[0_0_10px_rgba(234,179,8,0.4)] 
    hover:shadow-[0_0_10px_rgba(59,130,246,0.4)] transition-shadow duration-300"
            >
              <div className="truncate">
                <p className="text-xs sm:text-sm lg:text-base font-medium">
                  {format(new Date(day.date * 1000), "EEE, MMM d")}
                </p>
                <p className="text-xs sm:text-sm lg:text-base text-muted-foreground capitalize">
                  {day.weather.description}
                </p>
              </div>

              <div className="flex items-center justify-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 flex items-center justify-center">
                  <img
                    src={`https://openweathermap.org/img/wn/${day.weather.icon}@2x.png`}
                    alt={day.weather.description}
                    className="w-full h-full object-contain select-none outline-none focus:outline-none ring-0 dark:brightness-125 dark:contrast-110"
                    draggable={false}
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="flex justify-center gap-2 sm:gap-3 lg:gap-4">
                <span className="flex items-center text-blue-500 text-xs sm:text-sm lg:text-base">
                  <ArrowDown className="mr-1 h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
                  {formatTemp(day.temp_min)}
                </span>
                <span className="flex items-center text-red-500 text-xs sm:text-sm lg:text-base">
                  <ArrowUp className="mr-1 h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
                  {formatTemp(day.temp_max)}
                </span>
              </div>

              <div className="flex justify-center md:justify-end gap-2 sm:gap-3 lg:gap-4">
                <span className="flex items-center gap-1">
                  <Droplets className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-blue-500" />
                  <span className="text-xs sm:text-sm lg:text-base">{day.humidity}%</span>
                </span>
                <span className="flex items-center gap-1">
                  <Wind className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-blue-500" />
                  <span className="text-xs sm:text-sm lg:text-base">{formatWind(day.wind)}</span>
                </span>
              </div>

              {/* Additional spacing column for larger screens */}
              <div className="hidden lg:flex items-center justify-end">
                <span className="text-xs text-muted-foreground">
                  {format(new Date(day.date * 1000), "EEEE")}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}