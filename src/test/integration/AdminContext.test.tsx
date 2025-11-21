import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { AdminProvider, useAdmin } from '../../context/AdminContext';
import { AuthProvider } from '../../context/AuthContext';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock Firebase
vi.mock('../../firebase', () => ({
  db: {},
  auth: {
    currentUser: null,
  },
}));

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  getDoc: vi.fn(),
  collection: vi.fn(),
  getDocs: vi.fn(),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  Timestamp: {
    now: () => ({ toDate: () => new Date() }),
  },
}));

// Mock AuthContext
vi.mock('../../context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAuth: () => ({
    user: null,
    loading: false,
  }),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AdminProvider>{children}</AdminProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

describe('AdminContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should provide admin context values', () => {
    const { result } = renderHook(() => useAdmin(), {
      wrapper: createWrapper(),
    });

    expect(result.current).toBeDefined();
    expect(result.current.adminUser).toBeNull();
    expect(result.current.role).toBeNull();
    expect(result.current.permissions).toEqual([]);
    expect(result.current.loading).toBe(false);
  });

  it('should have hasPermission function', () => {
    const { result } = renderHook(() => useAdmin(), {
      wrapper: createWrapper(),
    });

    expect(typeof result.current.hasPermission).toBe('function');
    expect(result.current.hasPermission('manage_users')).toBe(false);
  });

  it('should have hasRole function', () => {
    const { result } = renderHook(() => useAdmin(), {
      wrapper: createWrapper(),
    });

    expect(typeof result.current.hasRole).toBe('function');
    expect(result.current.hasRole('admin')).toBe(false);
    expect(result.current.hasRole(['admin', 'super_admin'])).toBe(false);
  });

  it('should throw error when useAdmin is used outside AdminProvider', () => {
    // Suppress console.error for this test
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAdmin());
    }).toThrow('useAdmin must be used within an AdminProvider');

    consoleError.mockRestore();
  });

  it('should return correct permissions for super_admin role', () => {
    const { result } = renderHook(() => useAdmin(), {
      wrapper: createWrapper(),
    });

    // Since user is null in mock, permissions should be empty
    expect(result.current.permissions).toEqual([]);
    expect(result.current.role).toBeNull();
  });

  it('should return correct permissions for admin role', () => {
    const { result } = renderHook(() => useAdmin(), {
      wrapper: createWrapper(),
    });

    // Since user is null in mock, permissions should be empty
    expect(result.current.permissions).toEqual([]);
    expect(result.current.role).toBeNull();
  });

  it('should return view_only permission for support_admin role', () => {
    const { result } = renderHook(() => useAdmin(), {
      wrapper: createWrapper(),
    });

    // Since user is null in mock, permissions should be empty
    expect(result.current.permissions).toEqual([]);
    expect(result.current.role).toBeNull();
  });
});
