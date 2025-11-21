// Protected route component for admin pages
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAdmin } from '../../context/AdminContext';
import type { AdminRole } from '../../types/admin';

interface AdminRouteProps {
  children: React.ReactNode;
  requiredRole?: AdminRole | AdminRole[];
  fallback?: React.ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ 
  children, 
  requiredRole,
  fallback 
}) => {
  const { user, loading: authLoading } = useAuth();
  const { adminUser, role, loading: adminLoading, hasRole } = useAdmin();
  const location = useLocation();

  // Show loading state while checking authentication and admin status
  if (authLoading || adminLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
          <p className="mt-4 text-sm text-muted-foreground">Verifying permissions...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect to dashboard if not an admin
  if (!adminUser || !role) {
    return (
      <Navigate 
        to="/dashboard" 
        state={{ 
          error: 'You do not have permission to access the admin panel.' 
        }} 
        replace 
      />
    );
  }

  // Check if specific role is required
  if (requiredRole && !hasRole(requiredRole)) {
    // Show fallback or redirect
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <Navigate 
        to="/admin/dashboard" 
        state={{ 
          error: 'You do not have permission to access this page.' 
        }} 
        replace 
      />
    );
  }

  // All checks passed, render children
  return <>{children}</>;
};

export default AdminRoute;
