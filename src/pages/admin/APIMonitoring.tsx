import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import PermissionGate from '../../components/admin/PermissionGate';
import DataTable, { type ColumnDef } from '../../components/admin/DataTable';
import ChartContainer from '../../components/admin/ChartContainer';
import { useQuery, useMutation } from '@tanstack/react-query';
import { collection, getDocs, query, where, Timestamp, orderBy, limit, doc, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import type { APILog } from '../../types/admin';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { useAdmin } from '../../context/AdminContext';
import { Eye, EyeOff } from 'lucide-react';

const APIMonitoring: React.FC = () => {
  const { adminUser } = useAdmin();
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);

  // Fetch API usage for current month
  const { data: apiUsage, isLoading: usageLoading, refetch: refetchUsage } = useQuery({
    queryKey: ['apiUsage', adminUser?.uid],
    queryFn: async () => {
      // Only run query if user is authenticated and is an admin
      if (!adminUser) {
        console.log('No admin user, skipping API usage query');
        return { totalCalls: 0, limit: 1000000, percentage: 0 };
      }

      try {
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        
        const apiLogsQuery = query(
          collection(db, 'apiLogs'),
          where('timestamp', '>=', Timestamp.fromDate(startOfMonth))
        );
        const snapshot = await getDocs(apiLogsQuery);
        
        return {
          totalCalls: snapshot.size,
          limit: 1000000, // Example limit
          percentage: (snapshot.size / 1000000) * 100,
        };
      } catch (error: any) {
        console.error('Error fetching API usage:', error);
        
        // Handle permission errors gracefully
        if (error.code === 'permission-denied') {
          console.warn('Permission denied for apiLogs collection. User may not have admin role.');
        }
        
        return { totalCalls: 0, limit: 1000000, percentage: 0 };
      }
    },
    enabled: !!adminUser, // Only run query when admin user exists
    retry: false,
    staleTime: 60000, // Cache for 1 minute
  });

  // Fetch recent API logs
  const { data: apiLogs, isLoading: logsLoading, refetch: refetchLogs } = useQuery({
    queryKey: ['apiLogs', adminUser?.uid],
    queryFn: async () => {
      if (!adminUser) {
        console.log('No admin user, skipping API logs query');
        return [];
      }

      try {
        const logsQuery = query(
          collection(db, 'apiLogs'),
          orderBy('timestamp', 'desc'),
          limit(100)
        );
        const snapshot = await getDocs(logsQuery);
        return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as APILog));
      } catch (error: any) {
        console.error('Error fetching API logs:', error);
        
        if (error.code === 'permission-denied') {
          console.warn('Permission denied for apiLogs collection.');
        }
        
        return [];
      }
    },
    enabled: !!adminUser,
    retry: false,
    staleTime: 30000,
  });

  // Fetch error logs
  const { data: errorLogs, isLoading: errorsLoading, refetch: refetchErrors } = useQuery({
    queryKey: ['errorLogs', adminUser?.uid],
    queryFn: async () => {
      if (!adminUser) {
        console.log('No admin user, skipping error logs query');
        return [];
      }

      try {
        // Fetch all recent logs and filter errors client-side to avoid composite index
        const logsQuery = query(
          collection(db, 'apiLogs'),
          orderBy('timestamp', 'desc'),
          limit(200)
        );
        const snapshot = await getDocs(logsQuery);
        const allLogs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as APILog));
        
        // Filter for errors (status code >= 400) and take first 50
        return allLogs.filter(log => log.statusCode >= 400).slice(0, 50);
      } catch (error: any) {
        console.error('Error fetching error logs:', error);
        
        if (error.code === 'permission-denied') {
          console.warn('Permission denied for apiLogs collection.');
        }
        
        return [];
      }
    },
    enabled: !!adminUser,
    retry: false,
    staleTime: 30000,
  });

  // Fetch response time data
  const { data: responseTimeData, isLoading: responseTimeLoading, refetch: refetchResponseTime } = useQuery({
    queryKey: ['responseTime', adminUser?.uid],
    queryFn: async () => {
      if (!adminUser) {
        console.log('No admin user, skipping response time query');
        return [];
      }

      try {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const logsQuery = query(
          collection(db, 'apiLogs'),
          where('timestamp', '>=', Timestamp.fromDate(sevenDaysAgo))
        );
        const snapshot = await getDocs(logsQuery);
        
        // Aggregate by date
        const dataByDate: Record<string, { total: number; count: number }> = {};
        snapshot.forEach((doc) => {
          const data = doc.data();
          const date = data.timestamp.toDate().toISOString().split('T')[0];
          if (!dataByDate[date]) {
            dataByDate[date] = { total: 0, count: 0 };
          }
          dataByDate[date].total += data.responseTime || 0;
          dataByDate[date].count++;
        });
        
        return Object.entries(dataByDate)
          .map(([date, data]) => ({
            date,
            avgResponseTime: data.count > 0 ? Math.round(data.total / data.count) : 0,
          }))
          .sort((a, b) => a.date.localeCompare(b.date));
      } catch (error: any) {
        console.error('Error fetching response time data:', error);
        
        if (error.code === 'permission-denied') {
          console.warn('Permission denied for apiLogs collection.');
        }
        
        return [];
      }
    },
    enabled: !!adminUser,
    retry: false,
    staleTime: 60000,
  });

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetchUsage();
      refetchLogs();
      refetchErrors();
      refetchResponseTime();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [refetchUsage, refetchLogs, refetchErrors, refetchResponseTime]);

  // Update API key mutation
  const updateApiKeyMutation = useMutation({
    mutationFn: async (newApiKey: string) => {
      const settingsRef = doc(db, 'systemSettings', 'config');
      await updateDoc(settingsRef, {
        'apiKeys.openWeatherMap': newApiKey,
        updatedAt: Timestamp.now(),
        updatedBy: adminUser?.uid,
      });

      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'api_key_updated',
        targetResource: 'systemSettings:config',
        details: {},
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      toast.success('API key updated successfully');
      setApiKey('');
    },
    onError: (error: any) => {
      toast.error(`Failed to update API key: ${error.message}`);
    },
  });

  const handleUpdateApiKey = () => {
    if (apiKey.trim()) {
      updateApiKeyMutation.mutate(apiKey);
    }
  };

  const logColumns: ColumnDef<APILog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      render: (value) => format(value.toDate(), 'MMM dd, HH:mm:ss'),
    },
    { key: 'endpoint', header: 'Endpoint', sortable: true },
    { key: 'method', header: 'Method' },
    {
      key: 'statusCode',
      header: 'Status',
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs ${
          value >= 500 ? 'bg-red-100 text-red-800' :
          value >= 400 ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {value}
        </span>
      ),
    },
    {
      key: 'responseTime',
      header: 'Response Time',
      render: (value) => `${value}ms`,
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">API Monitoring</h2>

        {/* API Usage Gauge */}
        <div className="liquid-glass-medium p-6">
          <h3 className="text-lg font-semibold mb-4">API Usage (Current Month)</h3>
          {usageLoading ? (
            <div className="h-8 bg-muted rounded animate-pulse" />
          ) : (
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  {apiUsage?.totalCalls?.toLocaleString() || '0'} / {apiUsage?.limit?.toLocaleString() || '0'} calls
                </span>
                <span className="text-sm font-medium">{apiUsage?.percentage?.toFixed(2) || '0.00'}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-4">
                <div
                  className={`h-4 rounded-full ${
                    (apiUsage?.percentage || 0) > 90 ? 'bg-red-500' :
                    (apiUsage?.percentage || 0) > 70 ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(apiUsage?.percentage || 0, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Response Time Chart */}
        <ChartContainer
          title="Average Response Time (Last 7 Days)"
          height={300}
          loading={responseTimeLoading}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={responseTimeData || []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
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
                tickFormatter={(value) => `${value}ms`}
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
                            {payload[0].value}ms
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
                dataKey="avgResponseTime" 
                stroke="#2563eb" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        {/* API Request Logs */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Recent API Requests</h3>
          <DataTable
            data={apiLogs || []}
            columns={logColumns}
            searchable
            searchPlaceholder="Search logs..."
            pagination
            pageSize={10}
            loading={logsLoading}
          />
        </div>

        {/* Error Logs */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Error Logs</h3>
          <DataTable
            data={errorLogs || []}
            columns={logColumns}
            searchable
            searchPlaceholder="Search errors..."
            pagination
            pageSize={10}
            loading={errorsLoading}
          />
        </div>

        {/* API Key Management (Super Admin Only) */}
        <PermissionGate requiredPermission="manage_api_keys">
          <div className="liquid-glass-medium p-6">
            <h3 className="text-lg font-semibold mb-4">API Key Management</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">OpenWeatherMap API Key</label>
                <div className="flex gap-2 mt-2">
                  <div className="relative flex-1">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter new API key"
                      className="w-full px-3 py-2 border rounded-md pr-10"
                    />
                    <button
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-accent rounded"
                    >
                      {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <button
                    onClick={handleUpdateApiKey}
                    disabled={!apiKey.trim() || updateApiKeyMutation.isPending}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
                  >
                    {updateApiKeyMutation.isPending ? 'Updating...' : 'Update'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </PermissionGate>
      </div>
    </AdminLayout>
  );
};

export default APIMonitoring;
