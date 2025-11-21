import { useState, useEffect } from "react";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";

const TimeDisplay: React.FC = () => {
  const { location } = useLocation();
  const { timeFormat } = useSettings();
  const [dateTime, setDateTime] = useState<string>("--:--");
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  const computeCityDate = (offsetSeconds?: number) => {
    const now = new Date();
    if (typeof offsetSeconds === "number") {
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      return new Date(utcMs + offsetSeconds * 1000);
    }
    return now;
  };

  useEffect(() => {
    if (location) {
      setCurrentTime(computeCityDate(location.timezoneOffset));
    }
  }, [location]);

  // Separate interval for updating time
  useEffect(() => {
    if (!currentTime) return;

    const interval = setInterval(() => {
      setCurrentTime((prevTime) => (prevTime ? new Date(prevTime.getTime() + 1000) : prevTime));
    }, 1000);

    return () => clearInterval(interval);
  }, [currentTime]);

  useEffect(() => {
    if (!currentTime) return;

    let hoursNum = currentTime.getHours();
    const minutes = currentTime.getMinutes().toString().padStart(2, "0");
    let suffix = "";
    if (timeFormat === "12h") {
      suffix = hoursNum >= 12 ? " PM" : " AM";
      hoursNum = hoursNum % 12 || 12;
    }
    const hours = hoursNum.toString().padStart(2, "0");
    const day = currentTime.getDate().toString().padStart(2, "0");

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const month = monthNames[currentTime.getMonth()];
    const year = currentTime.getFullYear().toString().slice(-2);

    setDateTime(`${hours}:${minutes}${suffix} | ${day} ${month} ${year}`);
  }, [currentTime, timeFormat]);

  return (
    <div className="text-center font-mono text-lg font-semibold  dark:text-gray-200  text-black-500 hover:text-blue-500 dark:hover:text-yellow-500">
      {dateTime}
    </div>
  );
};

export default TimeDisplay;
