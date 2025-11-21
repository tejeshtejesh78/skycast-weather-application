// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protects routes from unauthenticated users
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    // Show loader state while auth is initializing
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!user) {
    // Redirect to login, preserve current location for redirect-after-login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // All good: render children
  return <>{children}</>;
};

export default ProtectedRoute;
