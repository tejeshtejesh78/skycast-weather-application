// Admin Panel Type Definitions
import { Timestamp } from 'firebase/firestore';

// Admin Roles
export type AdminRole = 'super_admin' | 'admin' | 'support_admin';

// Permissions
export type Permission =
  | 'manage_users'
  | 'manage_api_keys'
  | 'manage_roles'
  | 'edit_settings'
  | 'delete_logs'
  | 'edit_alerts'
  | 'view_only';

// Admin User
export interface AdminUser {
  uid: string;
  email: string;
  displayName: string | null;
  role: AdminRole;
  lastLogin: Date;
}

// Admin Permissions
export interface AdminPermissions {
  canManageUsers: boolean;
  canManageAPIKeys: boolean;
  canManageRoles: boolean;
  canEditSettings: boolean;
  canDeleteLogs: boolean;
  canEditAlerts: boolean;
  isReadOnly: boolean;
}

// Dashboard Stats
export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalAPICalls: number;
  errorCount: number;
}

// API Usage Data
export interface APIUsageData {
  date: string;
  calls: number;
}

// Location Stats
export interface LocationStats {
  name: string;
  searchCount: number;
  country: string;
}

// User Activity Log
export interface UserActivityLog {
  timestamp: Date;
  action: string;
  details: string;
}

// Firestore Collection Interfaces

// User Interface
export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Timestamp;
  lastLogin: Timestamp;
  isBlocked: boolean;
  role: 'user' | 'super_admin' | 'admin' | 'support_admin';
  savedLocations: SavedLocation[];
  searchHistory: SearchHistoryItem[];
  preferences: UserPreferences;
}

export interface SavedLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  country: string;
  savedAt: Timestamp;
}

export interface SearchHistoryItem {
  query: string;
  timestamp: Timestamp;
  lat: number;
  lon: number;
}

export interface UserPreferences {
  temperatureUnit: 'celsius' | 'fahrenheit';
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
}

// Admin Log Interface
export interface AdminLog {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: AdminAction;
  targetResource: string;
  details: Record<string, any>;
  timestamp: Timestamp;
  ipAddress: string;
}

export type AdminAction =
  | 'user_created'
  | 'user_updated'
  | 'user_deleted'
  | 'user_blocked'
  | 'user_unblocked'
  | 'role_changed'
  | 'alert_created'
  | 'alert_updated'
  | 'alert_deleted'
  | 'settings_updated'
  | 'api_key_updated'
  | 'logs_cleared'
  | 'login';

// Alert Interface
export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: string;
  scheduledFor: Timestamp | null;
  expiresAt: Timestamp | null;
  targetUsers: 'all' | string[];
}

// System Settings Interface
export interface SystemSettings {
  id: 'config';
  maintenanceMode: boolean;
  rateLimit: {
    requestsPerMinute: number;
    requestsPerHour: number;
  };
  userLimit: number;
  apiKeys: {
    openWeatherMap: string;
  };
  emailNotifications: {
    enabled: boolean;
    fromAddress: string;
  };
  cache: {
    weatherDataTTL: number;
    forecastDataTTL: number;
  };
  updatedAt: Timestamp;
  updatedBy: string;
}

// API Log Interface
export interface APILog {
  id: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  statusCode: number;
  responseTime: number;
  timestamp: Timestamp;
  userId: string | null;
  error: string | null;
}

// Feedback Interface
export interface Feedback {
  id: string;
  userId: string;
  userEmail: string;
  type: 'feedback' | 'bug_report';
  subject: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'resolved';
  response: string | null;
  respondedBy: string | null;
  respondedAt: Timestamp | null;
  createdAt: Timestamp;
}
