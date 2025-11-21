import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AdminRoute from '../../components/admin/AdminRoute';

// Mock contexts
vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../context/AdminContext', () => ({
  useAdmin: vi.fn(),
}));

const TestComponent = () => <div>Admin Content</div>;
const FallbackComponent = () => <div>Fallback Content</div>;

describe('AdminRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show loading state while checking authentication', async () => {
    const { useAuth } = await import('../../context/AuthContext');
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: true,
    } as any);

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: null,
      role: null,
      permissions: [],
      hasPermission: () => false,
      hasRole: () => false,
      loading: true,
      error: null,
    });

    render(
      <BrowserRouter>
        <AdminRoute>
          <TestComponent />
        </AdminRoute>
      </BrowserRouter>
    );

    expect(screen.getByText('Verifying permissions...')).toBeInTheDocument();
  });

  it('should redirect to login when user is not authenticated', async () => {
    const { useAuth } = await import('../../context/AuthContext');
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false,
    } as any);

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
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            <AdminRoute>
              <TestComponent />
            </AdminRoute>
          } />
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
  });

  it('should redirect to dashboard when user is not an admin', async () => {
    const { useAuth } = await import('../../context/AuthContext');
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAuth).mockReturnValue({
      user: {
        uid: 'user-123',
        email: 'user@example.com',
      } as any,
      loading: false,
    } as any);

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
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            <AdminRoute>
              <TestComponent />
            </AdminRoute>
          } />
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </BrowserRouter>
    );

    // The component should attempt to redirect to dashboard
    // Since we have a user but no admin role
    await waitFor(() => {
      // Check that we're not showing the admin content
      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('should render children when user is authenticated admin', async () => {
    const { useAuth } = await import('../../context/AuthContext');
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAuth).mockReturnValue({
      user: {
        uid: 'admin-123',
        email: 'admin@example.com',
      } as any,
      loading: false,
    } as any);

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
      hasRole: () => true,
      loading: false,
      error: null,
    });

    render(
      <BrowserRouter>
        <AdminRoute>
          <TestComponent />
        </AdminRoute>
      </BrowserRouter>
    );

    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });

  it('should check required role and show fallback when role does not match', async () => {
    const { useAuth } = await import('../../context/AuthContext');
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAuth).mockReturnValue({
      user: {
        uid: 'admin-123',
        email: 'admin@example.com',
      } as any,
      loading: false,
    } as any);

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
      <BrowserRouter>
        <AdminRoute requiredRole="super_admin" fallback={<FallbackComponent />}>
          <TestComponent />
        </AdminRoute>
      </BrowserRouter>
    );

    expect(screen.getByText('Fallback Content')).toBeInTheDocument();
  });

  it('should render children when required role matches', async () => {
    const { useAuth } = await import('../../context/AuthContext');
    const { useAdmin } = await import('../../context/AdminContext');

    vi.mocked(useAuth).mockReturnValue({
      user: {
        uid: 'super-admin-123',
        email: 'super@example.com',
      } as any,
      loading: false,
    } as any);

    vi.mocked(useAdmin).mockReturnValue({
      adminUser: {
        uid: 'super-admin-123',
        email: 'super@example.com',
        displayName: 'Super Admin',
        role: 'super_admin',
        lastLogin: new Date(),
      },
      role: 'super_admin',
      permissions: ['manage_users', 'manage_api_keys', 'manage_roles', 'edit_settings', 'delete_logs', 'edit_alerts'],
      hasPermission: () => true,
      hasRole: (role) => {
        if (Array.isArray(role)) {
          return role.includes('super_admin');
        }
        return role === 'super_admin';
      },
      loading: false,
      error: null,
    });

    render(
      <BrowserRouter>
        <AdminRoute requiredRole="super_admin">
          <TestComponent />
        </AdminRoute>
      </BrowserRouter>
    );

    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });
});
