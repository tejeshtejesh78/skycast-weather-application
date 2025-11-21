import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AlertsManagement from '../../pages/admin/AlertsManagement';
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
    fromDate: (date: Date) => ({
      toDate: () => date,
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

const mockAlerts = [
  {
    id: 'alert-1',
    title: 'System Maintenance',
    message: 'System will be under maintenance tonight',
    severity: 'warning' as const,
    isActive: true,
    createdAt: { toDate: () => new Date('2024-01-01') } as Timestamp,
    updatedAt: { toDate: () => new Date('2024-01-01') } as Timestamp,
    createdBy: 'admin-123',
    scheduledFor: null,
    expiresAt: null,
    targetUsers: 'all' as const,
  },
  {
    id: 'alert-2',
    title: 'New Feature',
    message: 'Check out our new weather radar feature',
    severity: 'info' as const,
    isActive: true,
    createdAt: { toDate: () => new Date('2024-01-02') } as Timestamp,
    updatedAt: { toDate: () => new Date('2024-01-02') } as Timestamp,
    createdBy: 'admin-123',
    scheduledFor: null,
    expiresAt: null,
    targetUsers: 'all' as const,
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

describe('AlertsManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render alerts management page', async () => {
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockAlerts.map(alert => ({
        id: alert.id,
        data: () => alert,
      })),
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    expect(screen.getByText('Alerts & Notifications')).toBeInTheDocument();
  });

  it('should display list of alerts', async () => {
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockAlerts.map(alert => ({
        id: alert.id,
        data: () => alert,
      })),
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('System Maintenance')).toBeInTheDocument();
      expect(screen.getByText('New Feature')).toBeInTheDocument();
    });
  });

  it('should show create alert button', async () => {
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: [],
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    expect(screen.getByText('Create Alert')).toBeInTheDocument();
  });

  it('should open create alert dialog when button is clicked', async () => {
    const user = userEvent.setup();
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: [],
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    const createButton = screen.getByText('Create Alert');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByText('Create a new alert for users')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Alert title')).toBeInTheDocument();
    });
  });

  it('should create new alert when form is submitted', async () => {
    const user = userEvent.setup();
    const { getDocs, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: [],
    } as any);

    vi.mocked(addDoc).mockResolvedValue({ id: 'new-alert-123' } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    const createButton = screen.getByText('Create Alert');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Alert title')).toBeInTheDocument();
    }, { timeout: 3000 });

    const titleInput = screen.getByPlaceholderText('Alert title');
    const messageInput = screen.getByPlaceholderText('Alert message');
    
    await user.type(titleInput, 'Test Alert');
    await user.type(messageInput, 'This is a test alert');

    const saveButton = screen.getByRole('button', { name: /Save/i });
    await user.click(saveButton);

    await waitFor(() => {
      expect(addDoc).toHaveBeenCalled();
    }, { timeout: 3000 });
  }, 10000);

  it('should open edit dialog when edit button is clicked', async () => {
    const user = userEvent.setup();
    const { getDocs } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockAlerts.map(alert => ({
        id: alert.id,
        data: () => alert,
      })),
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('System Maintenance')).toBeInTheDocument();
    });

    const editButtons = screen.getAllByTitle('Edit Alert');
    await user.click(editButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Edit Alert')).toBeInTheDocument();
      expect(screen.getByDisplayValue('System Maintenance')).toBeInTheDocument();
    });
  });

  it('should update alert when edit form is submitted', async () => {
    const user = userEvent.setup();
    const { getDocs, updateDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockAlerts.map(alert => ({
        id: alert.id,
        data: () => alert,
      })),
    } as any);

    vi.mocked(updateDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('System Maintenance')).toBeInTheDocument();
    }, { timeout: 3000 });

    const editButtons = screen.getAllByTitle('Edit Alert');
    await user.click(editButtons[0]);

    await waitFor(() => {
      expect(screen.getByDisplayValue('System Maintenance')).toBeInTheDocument();
    }, { timeout: 3000 });

    const titleInput = screen.getByDisplayValue('System Maintenance');
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Maintenance');

    const saveButton = screen.getByRole('button', { name: /Save/i });
    await user.click(saveButton);

    await waitFor(() => {
      expect(updateDoc).toHaveBeenCalled();
    }, { timeout: 3000 });
  }, 10000);

  it('should open delete confirmation dialog', async () => {
    const user = userEvent.setup();
    const { getDocs } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockAlerts.map(alert => ({
        id: alert.id,
        data: () => alert,
      })),
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('System Maintenance')).toBeInTheDocument();
    }, { timeout: 3000 });

    const deleteButtons = screen.getAllByTitle('Delete Alert');
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Delete Alert')).toBeInTheDocument();
    }, { timeout: 3000 });
  }, 10000);

  it('should delete alert when confirmed', async () => {
    const user = userEvent.setup();
    const { getDocs, deleteDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockAlerts.map(alert => ({
        id: alert.id,
        data: () => alert,
      })),
    } as any);

    vi.mocked(deleteDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('System Maintenance')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle('Delete Alert');
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Delete Alert')).toBeInTheDocument();
    });

    const confirmButton = screen.getByRole('button', { name: /Delete/i });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(deleteDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should display severity badges correctly', async () => {
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: mockAlerts.map(alert => ({
        id: alert.id,
        data: () => alert,
      })),
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('warning')).toBeInTheDocument();
      expect(screen.getByText('info')).toBeInTheDocument();
    });
  });

  it('should allow selecting severity in create form', async () => {
    const user = userEvent.setup();
    const { getDocs } = await import('firebase/firestore');
    vi.mocked(getDocs).mockResolvedValue({
      docs: [],
    } as any);

    render(<AlertsManagement />, { wrapper: createWrapper() });

    const createButton = screen.getByText('Create Alert');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByText('Create a new alert for users')).toBeInTheDocument();
    });

    const severitySelect = screen.getByRole('combobox');
    expect(severitySelect).toBeInTheDocument();
    
    // Verify severity options are available
    expect(screen.getByRole('option', { name: 'Info' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Warning' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Critical' })).toBeInTheDocument();
  });
});
