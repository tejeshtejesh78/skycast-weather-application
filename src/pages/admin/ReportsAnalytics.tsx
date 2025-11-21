import React from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import ChartContainer from '../../components/admin/ChartContainer';
import StatCard from '../../components/admin/StatCard';
import { Download, TrendingUp, Activity, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';

const ReportsAnalytics: React.FC = () => {

  // Fetch traffic analytics
  const { data: trafficData, isLoading: trafficLoading } = useQuery({
    queryKey: ['trafficAnalytics'],
    queryFn: async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const dataByDate: Record<string, Set<string>> = {};
      
      usersSnapshot.forEach((doc) => {
        const userData = doc.data();
        if (userData.lastLogin) {
          const date = userData.lastLogin.toDate().toISOString().split('T')[0];
          if (!dataByDate[date]) {
            dataByDate[date] = new Set();
          }
          dataByDate[date].add(doc.id);
        }
      });
      
      return Object.entries(dataByDate)
        .map(([date, users]) => ({
          date,
          activeUsers: users.size,
        }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-30);
    },
  });

  // Fetch most searched cities
  const { data: citiesData, isLoading: citiesLoading } = useQuery({
    queryKey: ['mostSearchedCities'],
    queryFn: async () => {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const cityCounts: Record<string, number> = {};
      
      usersSnapshot.forEach((doc) => {
        const userData = doc.data();
        if (userData.searchHistory && Array.isArray(userData.searchHistory)) {
          userData.searchHistory.forEach((search: any) => {
            const city = search.query;
            cityCounts[city] = (cityCounts[city] || 0) + 1;
          });
        }
      });
      
      return Object.entries(cityCounts)
        .map(([city, count]) => ({ city, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);
    },
  });

  // Fetch API usage stats
  const { data: apiStats, isLoading: apiStatsLoading } = useQuery({
    queryKey: ['apiStats'],
    queryFn: async () => {
      const apiLogsSnapshot = await getDocs(collection(db, 'apiLogs'));
      
      let totalCalls = 0;
      let totalResponseTime = 0;
      let errorCount = 0;
      
      apiLogsSnapshot.forEach((doc) => {
        const data = doc.data();
        totalCalls++;
        totalResponseTime += data.responseTime || 0;
        if (data.statusCode >= 400) {
          errorCount++;
        }
      });
      
      return {
        totalCalls,
        avgResponseTime: totalCalls > 0 ? Math.round(totalResponseTime / totalCalls) : 0,
        errorRate: totalCalls > 0 ? ((errorCount / totalCalls) * 100).toFixed(2) : '0',
      };
    },
  });

  const handleExportPDF = () => {
    toast.info('PDF export functionality would be implemented here');
  };

  const handleExportCSV = () => {
    if (!trafficData || !citiesData) return;
    
    // Simple CSV export
    const csvContent = [
      'Date,Active Users',
      ...trafficData.map(d => `${d.date},${d.activeUsers}`),
      '',
      'City,Search Count',
      ...citiesData.map(d => `${d.city},${d.count}`),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success('CSV exported successfully');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
          <h2 className="text-xl md:text-2xl font-bold">Reports & Analytics</h2>
          <div className="flex gap-2 flex-wrap">
            <button 
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-3 md:px-4 py-2 border rounded-md hover:bg-accent text-sm min-h-[44px]"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-3 md:px-4 py-2 border rounded-md hover:bg-accent text-sm min-h-[44px]"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sm:hidden">CSV</span>
            </button>
          </div>
        </div>

        {/* API Usage Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          <StatCard
            title="Total API Calls"
            value={apiStats?.totalCalls || 0}
            icon={Activity}
            loading={apiStatsLoading}
          />
          <StatCard
            title="Avg Response Time"
            value={`${apiStats?.avgResponseTime || 0}ms`}
            icon={Clock}
            loading={apiStatsLoading}
          />
          <StatCard
            title="Error Rate"
            value={`${apiStats?.errorRate || 0}%`}
            icon={TrendingUp}
            loading={apiStatsLoading}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {/* Traffic Analytics */}
          <ChartContainer
            title="Daily Active Users (Last 30 Days)"
            height={300}
            loading={trafficLoading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trafficData || []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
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
                              {payload[0].value} users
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
                  dataKey="activeUsers" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>

          {/* Most Searched Cities */}
          <ChartContainer
            title="Most Searched Cities (Top 20)"
            height={300}
            loading={citiesLoading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={citiesData || []} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#888888" opacity={0.2} horizontal={false} />
                <XAxis 
                  type="number" 
                  stroke="#888888"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  className="sm:text-xs"
                />
                <YAxis 
                  type="category" 
                  dataKey="city" 
                  stroke="#888888"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  width={75}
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
                  dataKey="count" 
                  fill="#2563eb" 
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ReportsAnalytics;
