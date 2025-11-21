// Admin Dashboard Overview
import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { Users, Activity, AlertCircle, TrendingUp } from 'lucide-react';
import StatCard from '../../components/admin/StatCard';
import AdminLayout from '../../components/admin/AdminLayout';
import ChartContainer from '../../components/admin/ChartContainer';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { DashboardStats, APIUsageData, LocationStats } from '../../types/admin';

const Dashboard: React.FC = () => {
  // Fetch dashboard statistics
  const { data: stats, isLoading, refetch } = useQuery<DashboardStats>({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      try {
        // Get total users
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const totalUsers = usersSnapshot.size;

        // Get active users (logged in within last 24 hours)
        const oneDayAgo = Timestamp.fromDate(
          new Date(Date.now() - 24 * 60 * 60 * 1000)
        );
        
        // Filter active users client-side to avoid index issues
        const allUsers = usersSnapshot.docs;
        const activeUsers = allUsers.filter(doc => {
          const data = doc.data();
          return data.lastLogin && data.lastLogin.toMillis() >= oneDayAgo.toMillis();
        }).length;

        // Get total API calls for current month
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        
        const apiLogsSnapshot = await getDocs(collection(db, 'apiLogs'));
        const apiLogs = apiLogsSnapshot.docs;
        
        // Filter by month client-side
        const totalAPICalls = apiLogs.filter(doc => {
          const data = doc.data();
          return data.timestamp && data.timestamp.toMillis() >= startOfMonth.getTime();
        }).length;

        // Get error count from last 24 hours - filter client-side
        const errorCount = apiLogs.filter(doc => {
          const data = doc.data();
          return data.timestamp && 
                 data.timestamp.toMillis() >= oneDayAgo.toMillis() &&
                 data.statusCode >= 400;
        }).length;

        return {
          totalUsers,
          activeUsers,
          totalAPICalls,
          errorCount,
        };
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return {
          totalUsers: 0,
          activeUsers: 0,
          totalAPICalls: 0,
          errorCount: 0,
        };
      }
    },
    staleTime: 60 * 1000, // 1 minute
    retry: 1,
  });

  // Fetch API usage data for last 30 days
  const { data: apiUsageData, isLoading: apiUsageLoading } = useQuery<APIUsageData[]>({
    queryKey: ['apiUsage'],
    queryFn: async () => {
      try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const apiLogsSnapshot = await getDocs(collection(db, 'apiLogs'));
        
        // Aggregate by date - filter client-side
        const dataByDate: Record<string, number> = {};
        apiLogsSnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.timestamp && data.timestamp.toMillis() >= thirtyDaysAgo.getTime()) {
            const date = data.timestamp.toDate().toISOString().split('T')[0];
            dataByDate[date] = (dataByDate[date] || 0) + 1;
          }
        });
        
        // Convert to array and sort by date
        return Object.entries(dataByDate)
          .map(([date, calls]) => ({ date, calls }))
          .sort((a, b) => a.date.localeCompare(b.date));
      } catch (error) {
        console.error('Error fetching API usage:', error);
        return [];
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });

  // Fetch most searched locations
  const { data: locationStats, isLoading: locationsLoading } = useQuery<LocationStats[]>({
    queryKey: ['mostSearchedLocations'],
    queryFn: async () => {
      try {
        const usersSnapshot = await getDocs(collection(db, 'users'));
        
        // Aggregate search history across all users
        const locationCounts: Record<string, { count: number; country: string }> = {};
        
        usersSnapshot.forEach((doc) => {
          const userData = doc.data();
          if (userData.searchHistory && Array.isArray(userData.searchHistory)) {
            userData.searchHistory.forEach((search: any) => {
              const key = `${search.query}`;
              if (!locationCounts[key]) {
                locationCounts[key] = { count: 0, country: search.country || 'Unknown' };
              }
              locationCounts[key].count++;
            });
          }
        });
        
        // Convert to array, sort by count, and take top 10
        return Object.entries(locationCounts)
          .map(([name, data]) => ({
            name,
            searchCount: data.count,
            country: data.country,
          }))
          .sort((a, b) => b.searchCount - a.searchCount)
          .slice(0, 10);
      } catch (error) {
        console.error('Error fetching location stats:', error);
        return [];
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 60000);

    return () => clearInterval(interval);
  }, [refetch]);

  return (
    <AdminLayout>
      <div className="space-y-3 sm:space-y-4 md:space-y-4 lg:space-y-5">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-3">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={Users}
            loading={isLoading}
          />
          <StatCard
            title="Active Users"
            value={stats?.activeUsers || 0}
            icon={TrendingUp}
            loading={isLoading}
          />
          <StatCard
            title="API Calls (Month)"
            value={stats?.totalAPICalls || 0}
            icon={Activity}
            loading={isLoading}
          />
          <StatCard
            title="Errors (24h)"
            value={stats?.errorCount || 0}
            icon={AlertCircle}
            loading={isLoading}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-4 lg:gap-5">
          {/* API Usage Chart */}
          <ChartContainer
            title="API Usage (Last 30 Days)"
            height={350}
            loading={apiUsageLoading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={apiUsageData || []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#888888" opacity={0.2} />
                <XAxis 
                  dataKey="date" 
                  stroke="#888888"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  className="sm:text-xs"
                />
                <YAxis 
                  stroke="#888888"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  className="sm:text-xs"
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length && label) {
                      return (
                        <div className="liquid-glass-strong p-1.5 sm:p-2 shadow-sm" style={{ zIndex: 10000 }}>
                          <div className="flex flex-col gap-1">
                            <span className="text-[0.70rem] sm:text-xs font-bold uppercase text-muted-foreground">
                              {new Date(label).toLocaleDateString()}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-primary">
                              {payload[0].value} calls
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                  wrapperStyle={{ zIndex: 10000, outline: 'none' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="calls" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>

          {/* Most Searched Locations Chart */}
          <ChartContainer
            title="Most Searched Locations (Top 10)"
            height={350}
            loading={locationsLoading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={locationStats || []} 
                margin={{ top: 5, right: 10, left: 10, bottom: 25 }}
              >
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke="#888888" 
                  opacity={0.2}
                />
                <XAxis 
                  dataKey="name" 
                  stroke="#888888"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  className="sm:text-xs"
                />
                <YAxis 
                  stroke="#888888"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  className="sm:text-xs"
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="liquid-glass-strong p-1.5 sm:p-2 shadow-sm" style={{ zIndex: 10000 }}>
                          <div className="flex flex-col gap-1">
                            <span className="text-[0.70rem] sm:text-xs font-bold">
                              {label}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-primary">
                              {payload[0].value} searches
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                  cursor={{ fill: 'hsl(var(--accent))', opacity: 0.1 }}
                  wrapperStyle={{ zIndex: 10000, outline: 'none' }}
                />
                <Bar 
                  dataKey="searchCount" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]}
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* System Health Indicators */}
        <div className="liquid-glass-medium p-4 md:p-5 lg:p-6 xl:p-8 rounded-lg">
          <h3 className="text-base md:text-lg xl:text-xl font-semibold mb-3 md:mb-4 xl:mb-6">System Health</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 xl:gap-6">
            <div className="flex items-center gap-3 xl:gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors">
              <div className="h-3 w-3 xl:h-4 xl:w-4 rounded-full bg-green-500 flex-shrink-0 shadow-lg shadow-green-500/50" />
              <div className="min-w-0">
                <p className="text-sm md:text-base font-medium truncate">API Status</p>
                <p className="text-xs md:text-sm text-muted-foreground">Operational</p>
              </div>
            </div>
            <div className="flex items-center gap-3 xl:gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors">
              <div className="h-3 w-3 xl:h-4 xl:w-4 rounded-full bg-green-500 flex-shrink-0 shadow-lg shadow-green-500/50" />
              <div className="min-w-0">
                <p className="text-sm md:text-base font-medium truncate">Database</p>
                <p className="text-xs md:text-sm text-muted-foreground">Connected</p>
              </div>
            </div>
            <div className="flex items-center gap-3 xl:gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors">
              <div className={`h-3 w-3 xl:h-4 xl:w-4 rounded-full flex-shrink-0 shadow-lg ${(stats?.errorCount || 0) > 10 ? 'bg-red-500 shadow-red-500/50' : 'bg-green-500 shadow-green-500/50'}`} />
              <div className="min-w-0">
                <p className="text-sm md:text-base font-medium truncate">Error Rate</p>
                <p className="text-xs md:text-sm text-muted-foreground">
                  {stats?.errorCount || 0} errors in 24h
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
