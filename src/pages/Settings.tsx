import { useSettings } from "@/context/SettingsContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThermometerSun, Wind as WindIcon, Clock, Settings as SettingsIcon, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

export function SettingsPage() {
  const { temperatureUnit, windUnit, timeFormat, setTemperatureUnit, setWindUnit, setTimeFormat } = useSettings();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-6 sm:py-8 md:py-12 px-3 sm:px-4">
      <div className="container mx-auto max-w-full sm:max-w-2xl lg:max-w-4xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4 }}
        >
          <Card className="shadow-2xl border-0">
            <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <SettingsIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    App Settings
                  </CardTitle>
                  <CardDescription className="text-sm sm:text-base mt-1">
                    Customize your weather experience
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
              {/* Units Section */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <ThermometerSun className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                  Units & Formats
                </h3>
                <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
                  {/* Temperature Unit */}
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="space-y-2 sm:space-y-3 p-4 sm:p-6 rounded-xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-700 border border-slate-200 dark:border-slate-600 shadow-md"
                  >
                    <label className="text-xs sm:text-sm font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <ThermometerSun className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" /> 
                      Temperature Unit
                    </label>
                    <Select value={temperatureUnit} onValueChange={(v) => setTemperatureUnit(v as any)}>
                      <SelectTrigger className="h-10 sm:h-12 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-blue-500">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="c">
                          <div className="flex items-center gap-2">
                            <span>Celsius (°C)</span>
                            {temperatureUnit === 'c' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                          </div>
                        </SelectItem>
                        <SelectItem value="f">
                          <div className="flex items-center gap-2">
                            <span>Fahrenheit (°F)</span>
                            {temperatureUnit === 'f' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Applies to current, hourly, and forecast displays
                    </p>
                  </motion.div>

                  {/* Wind Speed Unit */}
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="space-y-2 sm:space-y-3 p-4 sm:p-6 rounded-xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-700 border border-slate-200 dark:border-slate-600 shadow-md"
                  >
                    <label className="text-xs sm:text-sm font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <WindIcon className="h-4 w-4 sm:h-5 sm:w-5 text-cyan-500" /> 
                      Wind Speed Unit
                    </label>
                    <Select value={windUnit} onValueChange={(v) => setWindUnit(v as any)}>
                      <SelectTrigger className="h-10 sm:h-12 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-blue-500">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mps">
                          <div className="flex items-center gap-2">
                            <span>Meters per second (m/s)</span>
                            {windUnit === 'mps' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                          </div>
                        </SelectItem>
                        <SelectItem value="kmh">
                          <div className="flex items-center gap-2">
                            <span>Kilometers per hour (km/h)</span>
                            {windUnit === 'kmh' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                          </div>
                        </SelectItem>
                        <SelectItem value="mph">
                          <div className="flex items-center gap-2">
                            <span>Miles per hour (mph)</span>
                            {windUnit === 'mph' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Affects wind values across the app
                    </p>
                  </motion.div>

                  {/* Time Format */}
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="space-y-2 sm:space-y-3 p-4 sm:p-6 rounded-xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-700 border border-slate-200 dark:border-slate-600 shadow-md"
                  >
                    <label className="text-xs sm:text-sm font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" /> 
                      Time Format
                    </label>
                    <Select value={timeFormat} onValueChange={(v) => setTimeFormat(v as any)}>
                      <SelectTrigger className="h-10 sm:h-12 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-blue-500">
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="24h">
                          <div className="flex items-center gap-2">
                            <span>24-hour (13:00)</span>
                            {timeFormat === '24h' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                          </div>
                        </SelectItem>
                        <SelectItem value="12h">
                          <div className="flex items-center gap-2">
                            <span>12-hour (1:00 PM)</span>
                            {timeFormat === '12h' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Affects header clock, sunrise/sunset, and charts
                    </p>
                  </motion.div>
                </div>
              </div>

              {/* Info Banner */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="rounded-xl p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">Auto-save enabled</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      Your preferences are saved automatically and applied in real-time across all weather displays.
                    </p>
                  </div>
                </div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

