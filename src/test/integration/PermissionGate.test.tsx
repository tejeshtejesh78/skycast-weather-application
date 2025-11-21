import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import PermissionGate from '../../components/admin/PermissionGate';

// Mock AdminContext
vi.mock('../../context/AdminContext', () => ({
  useAdmin: vi.fn(),
}));

const TestContent = () => <div>Protected Content</div>;
const FallbackContent = () => <div>Fallback Content</div>;

describe('PermissionGate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render children when no requirements are specified', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: null,
      role: null,
      permissions: [],
      hasPermission: () => false,
      hasRole: () => false,
      loading: false,
      error: null,
    });

    render(
      <PermissionGate>
        <TestContent />
      </PermissionGate>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should render children when user has required role', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'admin-123',
        email: 'admin@example.com',
        displayName: 'Admin User',
        role: 'admin',
        lastLogin: new Date(),
      },
      role: 'admin',
      permissions: ['manage_users', 'edit_settings', 'edit_alerts'],
      hasPermission: () => true,
      hasRole: (role) => {
        if (Array.isArray(role)) {
          return role.includes('admin');
        }
        return role === 'admin';
      },
      loading: false,
      error: null,
    });

    render(
      <PermissionGate requiredRole="admin">
        <TestContent />
      </PermissionGate>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should render fallback when user does not have required role', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'support-123',
        email: 'support@example.com',
        displayName: 'Support Admin',
        role: 'support_admin',
        lastLogin: new Date(),
      },
      role: 'support_admin',
      permissions: ['view_only'],
      hasPermission: (perm) => perm === 'view_only',
      hasRole: (role) => {
        if (Array.isArray(role)) {
          return role.includes('support_admin');
        }
        return role === 'support_admin';
      },
      loading: false,
      error: null,
    });

    render(
      <PermissionGate requiredRole="admin" fallback={<FallbackContent />}>
        <TestContent />
      </PermissionGate>
    );

    expect(screen.getByText('Fallback Content')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('should render children when user has required permission', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'admin-123',
        email: 'admin@example.com',
        displayName: 'Admin User',
        role: 'admin',
        lastLogin: new Date(),
      },
      role: 'admin',
      permissions: ['manage_users', 'edit_settings', 'edit_alerts'],
      hasPermission: (perm) => ['manage_users', 'edit_settings', 'edit_alerts'].includes(perm),
      hasRole: () => true,
      loading: false,
      error: null,
    });

    render(
      <PermissionGate requiredPermission="manage_users">
        <TestContent />
      </PermissionGate>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should render fallback when user does not have required permission', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'support-123',
        email: 'support@example.com',
        displayName: 'Support Admin',
        role: 'support_admin',
        lastLogin: new Date(),
      },
      role: 'support_admin',
      permissions: ['view_only'],
      hasPermission: (perm) => perm === 'view_only',
      hasRole: () => true,
      loading: false,
      error: null,
    });

    render(
      <PermissionGate requiredPermission="manage_users" fallback={<FallbackContent />}>
        <TestContent />
      </PermissionGate>
    );

    expect(screen.getByText('Fallback Content')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('should render children when user has one of multiple required roles', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'admin-123',
        email: 'admin@example.com',
        displayName: 'Admin User',
        role: 'admin',
        lastLogin: new Date(),
      },
      role: 'admin',
      permissions: ['manage_users', 'edit_settings', 'edit_alerts'],
      hasPermission: () => true,
      hasRole: (role) => {
        if (Array.isArray(role)) {
          return role.includes('admin');
        }
        return role === 'admin';
      },
      loading: false,
      error: null,
    });

    render(
      <PermissionGate requiredRole={['admin', 'super_admin']}>
        <TestContent />
      </PermissionGate>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should render null fallback by default when permission check fails', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'support-123',
        email: 'support@example.com',
        displayName: 'Support Admin',
        role: 'support_admin',
        lastLogin: new Date(),
      },
      role: 'support_admin',
      permissions: ['view_only'],
      hasPermission: (perm) => perm === 'view_only',
      hasRole: (role) => {
        if (Array.isArray(role)) {
          return role.includes('support_admin');
        }
        return role === 'support_admin';
      },
      loading: false,
      error: null,
    });

    const { container } = render(
      <PermissionGate requiredPermission="manage_users">
        <TestContent />
      </PermissionGate>
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(container.textContent).toBe('');
  });

  it('should check both role and permission when both are specified', async () => {
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'admin-123',
        email: 'admin@example.com',
        displayName: 'Admin User',
        role: 'admin',
        lastLogin: new Date(),
      },
      role: 'admin',
      permissions: ['manage_users', 'edit_settings', 'edit_alerts'],
      hasPermission: (perm) => ['manage_users', 'edit_settings', 'edit_alerts'].includes(perm),
      hasRole: (role) => {
        if (Array.isArray(role)) {
          return role.includes('admin');
        }
        return role === 'admin';
      },
      loading: false,
      error: null,
    });

    render(
      <PermissionGate requiredRole="admin" requiredPermission="manage_users">
        <TestContent />
      </PermissionGate>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
