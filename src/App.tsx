import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/sonner";
import { WeatherDashboard } from "./pages/weather-dashboard";
import  Layout  from "./components/Layout";
import { ThemeProvider } from "./context/theme-provider";
import { LocationProvider } from "./context/LocationContext";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import {CityPage} from "./pages/city-page";
import "./App.css";
import Login from "./components/Login";
import ProfilePage from "./pages/Profile";
import { AuthProvider } from "./context/AuthContext";
import { AdminProvider } from "./context/AdminContext";
import { ErrorBoundary } from "./components/error-boundary";
import { SettingsProvider } from "./context/SettingsContext";
import MapPage from "./pages/map-page";
import { SettingsPage } from "./pages/Settings";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/admin/AdminRoute";
import Welcome from "./pages/Welcome";
import Signup from "./pages/Signup";
import { lazy, Suspense } from "react";

// Lazy load admin pages
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const SavedLocations = lazy(() => import("./pages/admin/SavedLocations"));
const APIMonitoring = lazy(() => import("./pages/admin/APIMonitoring"));
const AlertsManagement = lazy(() => import("./pages/admin/AlertsManagement"));
const SystemSettings = lazy(() => import("./pages/admin/SystemSettings"));
const AdminRoles = lazy(() => import("./pages/admin/AdminRoles"));
const ReportsAnalytics = lazy(() => import("./pages/admin/ReportsAnalytics"));
const FeedbackSupport = lazy(() => import("./pages/admin/FeedbackSupport"));
const AuditLogs = lazy(() => import("./pages/admin/AuditLogs"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <div className="totals bg-gradient-to-bl from-[#ffe4e6]  to-[#ccfbf1]
      dark:bg-[conic-gradient(at_top_left,_var(--tw-gradient-stops))] from-[#0f172a]  to-[#334155]">
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <AdminProvider>
                <ThemeProvider defaultTheme="light">
                  <SettingsProvider>
                    <LocationProvider>
                      <Layout>
                        <Routes>
                          <Route path="/" element={<Welcome />} />
                          <Route path="/login" element={<Login />} />
                          <Route path="/signup" element={<Signup />} />
                          {/* Protected Routes */}
                          <Route
                            path="/dashboard"
                            element={
                              <ProtectedRoute>
                                <WeatherDashboard />
                              </ProtectedRoute>
                            }
                          />
                          <Route
                            path="/city/:cityName"
                            element={
                              <ProtectedRoute>
                                <CityPage />
                              </ProtectedRoute>
                            }
                          />
                          <Route
                            path="/settings"
                            element={
                              <ProtectedRoute>
                                <SettingsPage />
                              </ProtectedRoute>
                            }
                          />
                          <Route
                            path="/map"
                            element={
                              <ProtectedRoute>
                                <MapPage />
                              </ProtectedRoute>
                            }
                          />
                          <Route
                            path="/profile"
                            element={
                              <ProtectedRoute>
                                <ProfilePage />
                              </ProtectedRoute>
                            }
                          />
                          {/* Admin Routes */}
                          <Route
                            path="/admin/dashboard"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <Dashboard />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/users"
                            element={
                              <AdminRoute requiredRole={['super_admin', 'admin']}>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <UserManagement />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/locations"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <SavedLocations />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/api-monitoring"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <APIMonitoring />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/alerts"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <AlertsManagement />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/settings"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <SystemSettings />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/roles"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <AdminRoles />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/reports"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <ReportsAnalytics />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/feedback"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <FeedbackSupport />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                          <Route
                            path="/admin/audit-logs"
                            element={
                              <AdminRoute>
                                <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                                  <AuditLogs />
                                </Suspense>
                              </AdminRoute>
                            }
                          />
                        </Routes>
                      </Layout>
                      <Toaster richColors />
                    </LocationProvider>
                  </SettingsProvider>
                </ThemeProvider>
              </AdminProvider>
            </BrowserRouter>
          </QueryClientProvider>
        </AuthProvider>
      </div>
    </ErrorBoundary>
  );
}

export default App;