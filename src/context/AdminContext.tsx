// Admin Context for role-based access control
import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import type { AdminRole, Permission, AdminUser } from '../types/admin';

interface AdminContextValue {
  adminUser: AdminUser | null;
  role: AdminRole | null;
  permissions: Permission[];
  hasPermission: (permission: Permission) => boolean;
  hasRole: (role: AdminRole | AdminRole[]) => boolean;
  loading: boolean;
  error: string | null;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const tokenRefreshIntervalRef = useRef<number | null>(null);

  // Permission mapping based on role
  const getPermissionsForRole = (userRole: AdminRole): Permission[] => {
    switch (userRole) {
      case 'super_admin':
        return [
          'manage_users',
          'manage_api_keys',
          'manage_roles',
          'edit_settings',
          'delete_logs',
          'edit_alerts',
        ];
      case 'admin':
        return [
          'manage_users',
          'edit_settings',
          'edit_alerts',
        ];
      case 'support_admin':
        return ['view_only'];
      default:
        return [];
    }
  };

  // Token refresh function
  const refreshAuthToken = async (): Promise<boolean> => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.warn('No user to refresh token for');
        return false;
      }

      // Force token refresh
      await currentUser.getIdToken(true);
      console.log('Auth token refreshed successfully');
      return true;
    } catch (err: any) {
      console.error('Error refreshing auth token:', err);
      
      // Handle token refresh errors
      if (err.code === 'auth/network-request-failed') {
        toast.error('Network error. Please check your connection.');
        return false;
      }
      
      if (err.code === 'auth/user-token-expired' || err.code === 'auth/invalid-user-token') {
        toast.error('Session expired. Please log in again.');
        // Clear admin state
        setAdminUser(null);
        setRole(null);
        setPermissions([]);
        // Redirect to login
        navigate('/login');
        return false;
      }
      
      // For other errors, log but don't redirect
      toast.error('Failed to refresh session. Please try again.');
      return false;
    }
  };

  useEffect(() => {
    const fetchAdminRole = async () => {
      if (!user) {
        setAdminUser(null);
        setRole(null);
        setPermissions([]);
        setLoading(false);
        
        // Clear token refresh interval when user logs out
        if (tokenRefreshIntervalRef.current) {
          clearInterval(tokenRefreshIntervalRef.current);
          tokenRefreshIntervalRef.current = null;
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Get user document from Firestore
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();
          const userRole = userData.role as AdminRole | undefined;

          // Check if user has admin role in Firestore
          if (userRole && ['super_admin', 'admin', 'support_admin'].includes(userRole)) {
            // User is an admin
            const admin: AdminUser = {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || userData.displayName || null,
              role: userRole,
              lastLogin: new Date(),
            };

            setAdminUser(admin);
            setRole(userRole);
            setPermissions(getPermissionsForRole(userRole));
            
            // Set up token refresh interval (every 55 minutes)
            if (!tokenRefreshIntervalRef.current) {
              tokenRefreshIntervalRef.current = setInterval(() => {
                refreshAuthToken();
              }, 55 * 60 * 1000); // 55 minutes in milliseconds
              
              console.log('Token refresh interval set up for admin user');
            }
          } else {
            // User is not an admin
            setAdminUser(null);
            setRole(null);
            setPermissions([]);
            
            // Clear token refresh interval for non-admin users
            if (tokenRefreshIntervalRef.current) {
              clearInterval(tokenRefreshIntervalRef.current);
              tokenRefreshIntervalRef.current = null;
            }
          }
        } else {
          // User document doesn't exist
          setAdminUser(null);
          setRole(null);
          setPermissions([]);
          
          // Clear token refresh interval
          if (tokenRefreshIntervalRef.current) {
            clearInterval(tokenRefreshIntervalRef.current);
            tokenRefreshIntervalRef.current = null;
          }
        }
      } catch (err: any) {
        console.error('Error fetching admin role:', err);
        setError(err.message || 'Failed to verify admin status');
        setAdminUser(null);
        setRole(null);
        setPermissions([]);
        
        // Clear token refresh interval on error
        if (tokenRefreshIntervalRef.current) {
          clearInterval(tokenRefreshIntervalRef.current);
          tokenRefreshIntervalRef.current = null;
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAdminRole();
    
    // Cleanup function to clear interval on unmount
    return () => {
      if (tokenRefreshIntervalRef.current) {
        clearInterval(tokenRefreshIntervalRef.current);
        tokenRefreshIntervalRef.current = null;
      }
    };
  }, [user, navigate]);

  // Check if user has a specific permission
  const hasPermission = (permission: Permission): boolean => {
    return permissions.includes(permission);
  };

  // Check if user has a specific role or one of multiple roles
  const hasRole = (requiredRole: AdminRole | AdminRole[]): boolean => {
    if (!role) return false;

    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(role);
    }

    return role === requiredRole;
  };

  const value: AdminContextValue = {
    adminUser,
    role,
    permissions,
    hasPermission,
    hasRole,
    loading,
    error,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

// Custom hook to use admin context
export const useAdmin = (): AdminContextValue => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
