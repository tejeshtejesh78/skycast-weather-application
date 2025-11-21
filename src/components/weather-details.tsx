import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Sunrise, Sunset, Compass, Gauge, Eye, Sun, Info } from "lucide-react";
import { format } from "date-fns";
import type { WeatherData } from "@/api/types";
import { useSettings } from "@/context/SettingsContext";

interface WeatherDetailsProps {
  data: WeatherData;
  uvi?: number | null;
}


export function WeatherDetails({ data, uvi }: WeatherDetailsProps) {
  const { wind, main, sys } = data;
  const { timeFormat } = useSettings();

  const formatTime = (timestamp: number) => {
    if (!timestamp) return "--:--";
    return format(new Date(timestamp * 1000), timeFormat === "12h" ? "h:mm a" : "HH:mm");
  };

  const getWindDirection = (degree: number) => {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const index =
      Math.round(((degree %= 360) < 0 ? degree + 360 : degree) / 45) % 8;
    return directions[index];
  };

  const getUVILevel = (uviValue: number | null | undefined): string => {
    if (uviValue === null || uviValue === undefined) return "--";
    if (uviValue <= 2) return "Low";
    if (uviValue <= 5) return "Moderate";
    if (uviValue <= 7) return "High";
    if (uviValue <= 10) return "Very High";
    return "Extreme";
  };

  const details = [
    {
      title: "Sunrise",
      value: formatTime(sys.sunrise),
      description: "Time at which the sun rises at your location.",
      icon: Sunrise,
      color: "text-orange-500",
    },
    {
      title: "Sunset",
      value: formatTime(sys.sunset),
      description: "Time at which the sun sets at your location.",
      icon: Sunset,
      color: "text-blue-500",
    },
    {
      title: "UV Index",
      value: uvi !== null && uvi !== undefined
        ? `${uvi} (${getUVILevel(uvi)})`
        : "--",
      description:
        "Measures the strength of the sun's ultraviolet radiation. 0–2: Low, 3–5: Moderate, 6–7: High, 8–10: Very High, 11+: Extreme.",
      icon: Sun,
      color: "text-yellow-500",
    },
    {
      title: "Wind Direction",
      value: `${getWindDirection(wind.deg)} (${wind.deg}°)` ,
      description:
        "Indicates the direction from which the wind is blowing.",
      icon: Compass,
      color: "text-green-500",
    },
    {
      title: "Pressure",
      value: `${main.pressure} hPa`,
      description:
        "Weight of the air above us.",
      icon: Gauge,
      color: "text-purple-500",
    },
    {
      title: "Visibility",
      value: data.visibility
        ? `${(data.visibility / 1000).toFixed(1)} km` // convert meters to km
        : "--",
      description:
        "Indicates how far you can clearly see ahead. Lower visibility often means fog, haze, or heavy precipitation.",
      icon: Eye,
      color: "text-blue-500",
    },
  ];

  return (
    <Card className="relative dark:hover:shadow-[0_0_10px_rgba(234,179,8,0.4)]
    hover:shadow-[0_0_10px_rgba(59,130,246,0.4)] bg-white/40 dark:bg-slate-900/30 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-lg">

      <CardHeader>
        <CardTitle>Weather Details</CardTitle>
      </CardHeader>

     <CardContent>
  <div className="grid gap-3 sm:gap-4 md:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
    {details.map((detail) => (
      <div
        key={detail.title}
        className="flex items-start justify-between rounded-lg border p-3 sm:p-4 lg:p-5 bg-white/30 dark:bg-slate-900/20 
              dark:hover:shadow-[0_0_10px_rgba(234,179,8,0.4)]
    hover:shadow-[0_0_10px_rgba(59,130,246,0.4)] transition-shadow duration-300"
      >
        {/* Left side: Icon + Text */}
        <div className="flex items-start gap-2 sm:gap-3 lg:gap-4">
          <detail.icon className={`h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 mt-1 ${detail.color} flex-shrink-0`} />
          <div>
            <p className="text-xs sm:text-sm lg:text-base font-medium leading-none">{detail.title}</p>
            <p className="text-xs sm:text-sm lg:text-base text-muted-foreground mt-1">{detail.value}</p>
          </div>
        </div>
          
        {/* Right side: info tooltip */}
        {detail.description && (
          <div className="relative group flex items-center justify-center">
            <Info
              tabIndex={0}
              aria-label={`${detail.title} info`}
              className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-muted-foreground hover:text-blue-500 dark:hover:text-yellow-400 transition-colors duration-200 cursor-pointer focus:outline-none flex-shrink-0"
            />
            {/* Mobile: tooltip appears below */}
            <div
              className="pointer-events-none absolute top-6 right-0 w-[200px] whitespace-pre-line liquid-glass-strong shadow-sm p-1.5 text-[0.65rem] leading-relaxed opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 z-50 sm:hidden"
              role="tooltip"
            >
              {detail.description}
            </div>
            {/* Desktop: tooltip appears to the left */}
            <div
              className="pointer-events-none absolute right-6 lg:right-7 top-1/2 -translate-y-1/2 w-[220px] lg:w-[260px] whitespace-pre-line liquid-glass-strong shadow-sm p-2 lg:p-3 text-xs lg:text-sm leading-relaxed opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 z-50 hidden sm:block"
              role="tooltip"
            >
              {detail.description}
            </div>
          </div>
        )}
      </div>
    ))}
  </div>
</CardContent>

    </Card>
  );
}
