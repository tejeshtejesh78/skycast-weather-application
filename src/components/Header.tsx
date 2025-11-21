import { Link } from "react-router-dom";
import { Settings, Map, Home, Shield} from "lucide-react";
import { CitySearch } from "./city-search";
import { ThemeToggle } from "./theme-toggle";
import { useTheme } from "@/context/theme-provider";
import TimeDisplay from "./datetime";
import ProfileIcon from "./Profile";
import { useAdmin } from "../context/AdminContext";







export function Header() {
  const { theme } = useTheme();
  const { adminUser } = useAdmin();

  return (
    <header className="sticky top-0 z-[2000] w-full border-b py-2 sm:py-3 rounded-b-xl
    bg-white-800 bg-clip-padding backdrop-blur-lg bg-opacity-10 backdrop-saturate-200 backdrop-contrast-110"
    role="banner">
      <div className="container mx-auto flex h-14 sm:h-16 items-center justify-between px-2 sm:px-4 md:px-6">
        <Link to={"/"} aria-label="Go to home page">
          <img
            src={theme === "dark" ? "/skycast2.png" : "/skycast1.png"}
            alt="SkyCast Logo"
            className="h-8 sm:h-10 md:h-12"
          />
        </Link>
        <nav className="flex items-center justify-around border rounded-lg px-1 sm:px-2 py-1 w-auto mx-2 sm:mx-auto bg-white-100 dark:bg-gray-800/70 gap-1 sm:gap-2 md:gap-3 liquid-glass-medium" role="toolbar" aria-label="Main navigation">
          <div role="none">
            <Link to="/dashboard" aria-label="Go to dashboard" className="flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 text-black-500 hover:text-blue-500 dark:hover:text-yellow-500">
              <Home className="h-4 w-4 sm:h-5 sm:w-5" />
            </Link>
          </div>
          <div role="none">
            <CitySearch />
          </div>
          <div role="none">
            <ThemeToggle />
          </div>
          <div role="none">
            <Link to="/settings" aria-label="Open settings" className="flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 text-black-500 hover:text-blue-500 dark:hover:text-yellow-500">
              <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
            </Link>
          </div>
          <div className="map">
            <Link to="/map" aria-label="Pick location on map" className="flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 text-black-500 hover:text-blue-500 dark:hover:text-yellow-500">
              <Map className="h-4 w-4 sm:h-5 sm:w-5" />
            </Link>
          </div>
          {adminUser && (
            <div role="none">
              <Link to="/admin/dashboard" aria-label="Admin Panel" className="flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 text-black-500 hover:text-blue-500 dark:hover:text-yellow-500">
                <Shield className="h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
            </div>
          )}
        </nav>
        <div className="flex gap-2 sm:gap-4">
          <div className="timedate hidden md:block">
            <TimeDisplay/>
          </div>
          <div className="profile">
            <ProfileIcon/>
          </div>
        </div>
      </div>
    </header>
  );
}