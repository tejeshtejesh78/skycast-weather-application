import { useNavigate } from "react-router-dom";
import LocationPicker from "@/components/map";
import { weatherAPI } from "@/api/weather";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Navigation, Globe } from "lucide-react";
import { motion } from "motion/react";

export function MapPage() {
  const navigate = useNavigate();

  async function handleSelect(lat: number, lon: number) {
    try {
      const results = await weatherAPI.reverseGeocode({ lat, lon });
      const city = results?.[0]?.name || "Selected";
      navigate(`/city/${encodeURIComponent(city)}?lat=${lat}&lon=${lon}`);
    } catch {
      navigate(`/city/Selected?lat=${lat}&lon=${lon}`);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-6 sm:py-8 md:py-12 px-3 sm:px-4">
      <div className="container mx-auto max-w-full sm:max-w-4xl lg:max-w-6xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4 }}
        >
          <Card className="shadow-2xl border-0">
            <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Globe className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Location Picker
                  </CardTitle>
                  <CardDescription className="text-sm sm:text-base mt-1">
                    Select any location on the map to view weather details
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {/* Instructions Banner */}
              <div className="p-4 sm:p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-b border-slate-200 dark:border-slate-700">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
                  <div className="flex items-start gap-2 sm:gap-3 flex-1">
                    <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">How to use</p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Click anywhere on the map to select a location and view its weather forecast
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-3 flex-1">
                    <Navigation className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">Navigation</p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Zoom, pan, and explore different regions to find your desired location
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map Container */}
              <div className="relative">
                <LocationPicker onSelect={handleSelect} />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default MapPage;


