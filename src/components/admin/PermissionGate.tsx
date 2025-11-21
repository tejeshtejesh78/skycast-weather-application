// Permission Gate for conditional rendering based on user permissions
import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import type { AdminRole, Permission } from '../../types/admin';

interface PermissionGateProps {
  children: React.ReactNode;
  requiredRole?: AdminRole | AdminRole[];
  requiredPermission?: Permission;
  fallback?: React.ReactNode;
}

const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  requiredRole,
  requiredPermission,
  fallback = null,
}) => {
  const { hasRole, hasPermission } = useAdmin();

  // Check role requirement
  if (requiredRole) {
    if (!hasRole(requiredRole)) {
      return <>{fallback}</>;
    }
  }

  // Check permission requirement
  if (requiredPermission) {
    if (!hasPermission(requiredPermission)) {
      return <>{fallback}</>;
    }
  }

  // All checks passed, render children
  return <>{children}</>;
};

export default PermissionGate;
