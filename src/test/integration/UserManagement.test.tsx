import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UserManagement from '../../pages/admin/UserManagement';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { Timestamp } from 'firebase/firestore';

// Mock Firebase
vi.mock('../../firebase', () => ({
  db: {},
  auth: { currentUser: null },
}));

// Mock Firestore functions
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  getDocs: vi.fn(),
  doc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  addDoc: vi.fn(),
  Timestamp: {
    now: () => ({
      toDate: () => new Date('2024-01-01'),
    }),
  },
}));

// Mock contexts
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      uid: 'admin-123',
      email: 'admin@example.com',
    },
    loading: false,
  }),
}));

vi.mock('../../context/AdminContext', () => ({
  useAdmin: () => ({
    adminUser: {
      uid: 'admin-123',
      email: 'admin@example.com',
      displayName: 'Admin User',
      role: 'admin',
      lastLogin: new Date(),
    },
    role: 'admin',
    permissions: ['manage_users', 'edit_settings', 'edit_alerts'],
    hasPermission: (perm: string) => ['manage_users', 'edit_settings', 'edit_alerts'].includes(perm),
    hasRole: () => true,
    loading: false,
    error: null,
  }),
}));

// Mock AdminLayout
vi.mock('../../components/admin/AdminLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const mockUsers = [
  {
    uid: 'user-1',
    email: 'user1@example.com',
    displayName: 'User One',
    photoURL: null,
    createdAt: { toDate: () => new Date('2024-01-01') } as Timestamp,
    lastLogin: { toDate: () => new Date('2024-01-15') } as Timestamp,
    isBlocked: false,
    role: 'user' as const,
    savedLocations: [],
    searchHistory: [],
    preferences: {
      temperatureUnit: 'celsius' as const,
      theme: 'system' as const,
      notifications: true,
    },
  },
  {
    uid: 'user-2',
    email: 'user2@example.com',
    displayName: 'User Two',
    photoURL: null,
    createdAt: { toDate: () => new Date('2024-01-02') } as Timestamp,
    lastLogin: { toDate: () => new Date('2024-01-16') } as Timestamp,
    isBlocked: true,
    role: 'user' as const,
    savedLocations: [],
    searchHistory: [],
    preferences: {
      temperatureUnit: 'fahrenheit' as const,
      theme: 'dark' as const,
      notifications: false,
    },
  },
];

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
        {children}
      </QueryClientProvider>
    </BrowserRouter>
  );
};

describe('UserManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render user management page', async () => {
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(user => ({
        id: user.uid,
        data: () => user,
      })),
    } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    expect(screen.getByText('User Management')).toBeInTheDocument();
  });

  it('should display list of users', async () => {
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(user => ({
        id: user.uid,
        data: () => user,
      })),
    } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
      expect(screen.getByText('user2@example.com')).toBeInTheDocument();
    });
  });

  it('should show user status badges', async () => {
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(user => ({
        id: user.uid,
        data: () => user,
      })),
    } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Blocked')).toBeInTheDocument();
    });
  });

  it('should open edit dialog when edit button is clicked', async () => {
    const user = userEvent.setup();
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(mockUser => ({
        id: mockUser.uid,
        data: () => mockUser,
      })),
    } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });

    const editButtons = screen.getAllByTitle('Edit User');
    await user.click(editButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Edit User')).toBeInTheDocument();
      expect(screen.getByDisplayValue('User One')).toBeInTheDocument();
    });
  });

  it('should update user when edit form is submitted', async () => {
    const user = userEvent.setup();
    const { getDocs, updateDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(mockUser => ({
        id: mockUser.uid,
        data: () => mockUser,
      })),
    } as any);

    vi.mocked(updateDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });

    const editButtons = screen.getAllByTitle('Edit User');
    await user.click(editButtons[0]);

    await waitFor(() => {
      expect(screen.getByDisplayValue('User One')).toBeInTheDocument();
    });

    const nameInput = screen.getByDisplayValue('User One');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Name');

    const saveButton = screen.getByText('Save');
    await user.click(saveButton);

    await waitFor(() => {
      expect(updateDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should open delete confirmation dialog', async () => {
    const user = userEvent.setup();
    const { getDocs } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(mockUser => ({
        id: mockUser.uid,
        data: () => mockUser,
      })),
    } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle('Delete User');
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Delete User')).toBeInTheDocument();
      expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument();
    });
  });

  it('should delete user when confirmed', async () => {
    const user = userEvent.setup();
    const { getDocs, deleteDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(mockUser => ({
        id: mockUser.uid,
        data: () => mockUser,
      })),
    } as any);

    vi.mocked(deleteDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle('Delete User');
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Delete User')).toBeInTheDocument();
    });

    const confirmButton = screen.getByRole('button', { name: /Delete/i });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(deleteDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should toggle user block status', async () => {
    const user = userEvent.setup();
    const { getDocs, updateDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(mockUser => ({
        id: mockUser.uid,
        data: () => mockUser,
      })),
    } as any);

    vi.mocked(updateDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });

    const blockButtons = screen.getAllByTitle('Block User');
    await user.click(blockButtons[0]);

    await waitFor(() => {
      expect(updateDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should open user activity dialog', async () => {
    const user = userEvent.setup();
    const { getDocs } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockUsers.map(mockUser => ({
        id: mockUser.uid,
        data: () => mockUser,
      })),
    } as any);

    render(<UserManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('user1@example.com')).toBeInTheDocument();
    });

    const viewButtons = screen.getAllByTitle('View Activity');
    await user.click(viewButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('User Activity')).toBeInTheDocument();
      expect(screen.getByText('Account Information')).toBeInTheDocument();
    });
  });
});
