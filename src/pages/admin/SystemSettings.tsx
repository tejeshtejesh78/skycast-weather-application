import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import PermissionGate from '../../components/admin/PermissionGate';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, updateDoc, setDoc, Timestamp, addDoc, collection } from 'firebase/firestore';
import { db } from '../../firebase';
import type { SystemSettings as SystemSettingsType } from '../../types/admin';
import { toast } from 'sonner';
import { useAdmin } from '../../context/AdminContext';
import { Eye, EyeOff } from 'lucide-react';

const SystemSettings: React.FC = () => {
  const queryClient = useQueryClient();
  const { adminUser, hasPermission } = useAdmin();
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [settings, setSettings] = useState({
    maintenanceMode: false,
    requestsPerMinute: 60,
    requestsPerHour: 1000,
    userLimit: 10000,
  });

  // Fetch system settings
  const { isLoading } = useQuery({
    queryKey: ['systemSettings'],
    queryFn: async () => {
      const settingsRef = doc(db, 'systemSettings', 'config');
      const settingsDoc = await getDoc(settingsRef);
      
      if (settingsDoc.exists()) {
        const data = settingsDoc.data() as SystemSettingsType;
        setSettings({
          maintenanceMode: data.maintenanceMode,
          requestsPerMinute: data.rateLimit.requestsPerMinute,
          requestsPerHour: data.rateLimit.requestsPerHour,
          userLimit: data.userLimit,
        });
        return data;
      }
      return null;
    },
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: Partial<typeof settings>) => {
      const settingsRef = doc(db, 'systemSettings', 'config');
      const settingsDoc = await getDoc(settingsRef);
      
      const updateData: any = {
        updatedAt: Timestamp.now(),
        updatedBy: adminUser?.uid,
      };

      if (updates.maintenanceMode !== undefined) {
        updateData.maintenanceMode = updates.maintenanceMode;
      }
      if (updates.requestsPerMinute !== undefined || updates.requestsPerHour !== undefined) {
        updateData.rateLimit = {
          requestsPerMinute: updates.requestsPerMinute ?? settings.requestsPerMinute,
          requestsPerHour: updates.requestsPerHour ?? settings.requestsPerHour,
        };
      }
      if (updates.userLimit !== undefined) {
        updateData.userLimit = updates.userLimit;
      }

      if (settingsDoc.exists()) {
        await updateDoc(settingsRef, updateData);
      } else {
        await setDoc(settingsRef, {
          ...updateData,
          id: 'config',
          apiKeys: { openWeatherMap: '' },
          emailNotifications: { enabled: false, fromAddress: '' },
          cache: { weatherDataTTL: 300, forecastDataTTL: 3600 },
        });
      }

      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'settings_updated',
        targetResource: 'systemSettings:config',
        details: updates,
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSettings'] });
      toast.success('Settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update settings: ${error.message}`);
    },
  });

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
      setShowApiKey(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to update API key: ${error.message}`);
    },
  });

  const handleToggleMaintenance = () => {
    const newValue = !settings.maintenanceMode;
    setSettings({ ...settings, maintenanceMode: newValue });
    updateSettingsMutation.mutate({ maintenanceMode: newValue });
  };

  const handleUpdateRateLimit = () => {
    updateSettingsMutation.mutate({
      requestsPerMinute: settings.requestsPerMinute,
      requestsPerHour: settings.requestsPerHour,
    });
  };

  const handleUpdateUserLimit = () => {
    updateSettingsMutation.mutate({ userLimit: settings.userLimit });
  };

  const handleUpdateApiKey = () => {
    if (apiKey.trim()) {
      updateApiKeyMutation.mutate(apiKey);
    }
  };

  const isReadOnly = hasPermission('view_only');

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">System Settings</h2>
          <div className="liquid-glass-medium p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-muted rounded w-1/4" />
              <div className="h-10 bg-muted rounded" />
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-4 md:space-y-6">
        <h2 className="text-xl md:text-2xl font-bold">System Settings</h2>

        {/* General Settings */}
        <div className="liquid-glass-medium p-4 md:p-5 lg:p-6">
          <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">General Settings</h3>
          <div className="space-y-4 md:space-y-6">
            {/* Maintenance Mode */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex-1">
                <p className="font-medium text-sm md:text-base">Maintenance Mode</p>
                <p className="text-xs md:text-sm text-muted-foreground">
                  Enable to prevent users from accessing the application
                </p>
              </div>
              <button
                onClick={handleToggleMaintenance}
                disabled={isReadOnly || updateSettingsMutation.isPending}
                className={`relative inline-flex h-7 w-12 md:h-6 md:w-11 items-center rounded-full transition-colors flex-shrink-0 ${
                  settings.maintenanceMode ? 'bg-primary' : 'bg-muted'
                } ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span
                  className={`inline-block h-5 w-5 md:h-4 md:w-4 transform rounded-full bg-white transition-transform ${
                    settings.maintenanceMode ? 'translate-x-6 md:translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Rate Limiting */}
            <div>
              <p className="font-medium mb-2 text-sm md:text-base">Rate Limiting</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="text-xs md:text-sm text-muted-foreground">Requests per Minute</label>
                  <input
                    type="number"
                    value={settings.requestsPerMinute}
                    onChange={(e) => setSettings({ ...settings, requestsPerMinute: parseInt(e.target.value) || 0 })}
                    disabled={isReadOnly}
                    className="w-full mt-1 px-3 py-2.5 md:py-2 border rounded-md disabled:opacity-50 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="text-xs md:text-sm text-muted-foreground">Requests per Hour</label>
                  <input
                    type="number"
                    value={settings.requestsPerHour}
                    onChange={(e) => setSettings({ ...settings, requestsPerHour: parseInt(e.target.value) || 0 })}
                    disabled={isReadOnly}
                    className="w-full mt-1 px-3 py-2.5 md:py-2 border rounded-md disabled:opacity-50 text-sm min-h-[44px]"
                  />
                </div>
              </div>
              {!isReadOnly && (
                <button
                  onClick={handleUpdateRateLimit}
                  disabled={updateSettingsMutation.isPending}
                  className="mt-3 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 text-sm min-h-[44px]"
                >
                  {updateSettingsMutation.isPending ? 'Updating...' : 'Update Rate Limits'}
                </button>
              )}
            </div>

            {/* User Limit */}
            <div>
              <p className="font-medium mb-2 text-sm md:text-base">User Limit</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="number"
                  value={settings.userLimit}
                  onChange={(e) => setSettings({ ...settings, userLimit: parseInt(e.target.value) || 0 })}
                  disabled={isReadOnly}
                  className="flex-1 px-3 py-2.5 md:py-2 border rounded-md disabled:opacity-50 text-sm min-h-[44px]"
                />
                {!isReadOnly && (
                  <button
                    onClick={handleUpdateUserLimit}
                    disabled={updateSettingsMutation.isPending}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 text-sm min-h-[44px] whitespace-nowrap"
                  >
                    {updateSettingsMutation.isPending ? 'Updating...' : 'Update'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* API Configuration (Super Admin Only) */}
        <PermissionGate requiredPermission="manage_api_keys">
          <div className="liquid-glass-medium p-4 md:p-5 lg:p-6">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">API Configuration</h3>
            <div>
              <label className="text-xs md:text-sm font-medium">OpenWeatherMap API Key</label>
              <div className="flex flex-col sm:flex-row gap-2 mt-2">
                <div className="relative flex-1">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter new API key"
                    className="w-full px-3 py-2.5 md:py-2 border rounded-md pr-12 text-sm min-h-[44px]"
                  />
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-accent rounded min-h-[44px] min-w-[44px] flex items-center justify-center"
                  >
                    {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  onClick={handleUpdateApiKey}
                  disabled={!apiKey.trim() || updateApiKeyMutation.isPending}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 text-sm min-h-[44px] whitespace-nowrap"
                >
                  {updateApiKeyMutation.isPending ? 'Updating...' : 'Update'}
                </button>
              </div>
            </div>
          </div>
        </PermissionGate>
      </div>
    </AdminLayout>
  );
};

export default SystemSettings;
