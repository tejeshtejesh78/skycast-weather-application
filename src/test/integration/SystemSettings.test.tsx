import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SystemSettings from '../../pages/admin/SystemSettings';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock Firebase
vi.mock('../../firebase', () => ({
  db: {},
  auth: { currentUser: null },
}));

// Mock Firestore functions
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  getDoc: vi.fn(),
  updateDoc: vi.fn(),
  setDoc: vi.fn(),
  addDoc: vi.fn(),
  collection: vi.fn(),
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

// Mock AdminContext - will be overridden in each describe block
vi.mock('../../context/AdminContext', () => ({
  useAdmin: vi.fn(),
}));

// Mock AdminLayout
vi.mock('../../components/admin/AdminLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const mockSettings = {
  id: 'config',
  maintenanceMode: false,
  rateLimit: {
    requestsPerMinute: 60,
    requestsPerHour: 1000,
  },
  userLimit: 10000,
  apiKeys: {
    openWeatherMap: 'test-api-key',
  },
  emailNotifications: {
    enabled: false,
    fromAddress: '',
  },
  cache: {
    weatherDataTTL: 300,
    forecastDataTTL: 3600,
  },
  updatedAt: { toDate: () => new Date('2024-01-01') },
  updatedBy: 'admin-123',
};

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

describe('SystemSettings - Admin Role', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    
    // Mock admin role
    const AdminContext = await import('../../context/AdminContext');
    vi.mocked(AdminContext.useAdmin).mockReturnValue({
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
    });
  });

  it('should render system settings page', async () => {
    const { getDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    expect(screen.getByText('System Settings')).toBeInTheDocument();
  });

  it('should display general settings section', async () => {
    const { getDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('General Settings')).toBeInTheDocument();
      expect(screen.getByText('Maintenance Mode')).toBeInTheDocument();
    });
  });

  it('should toggle maintenance mode', async () => {
    const user = userEvent.setup();
    const { getDoc, updateDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    vi.mocked(updateDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Maintenance Mode')).toBeInTheDocument();
    });

    const toggleButton = screen.getByRole('button', { name: '' });
    await user.click(toggleButton);

    await waitFor(() => {
      expect(updateDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should update rate limiting settings', async () => {
    const user = userEvent.setup();
    const { getDoc, updateDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    vi.mocked(updateDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('Rate Limiting')).toBeInTheDocument();
    });

    const perMinuteInput = screen.getByDisplayValue('60');
    await user.clear(perMinuteInput);
    await user.type(perMinuteInput, '100');

    const updateButton = screen.getByText('Update Rate Limits');
    await user.click(updateButton);

    await waitFor(() => {
      expect(updateDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should update user limit', async () => {
    const user = userEvent.setup();
    const { getDoc, updateDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    vi.mocked(updateDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('User Limit')).toBeInTheDocument();
    });

    const userLimitInput = screen.getByDisplayValue('10000');
    await user.clear(userLimitInput);
    await user.type(userLimitInput, '15000');

    const updateButtons = screen.getAllByText('Update');
    await user.click(updateButtons[0]);

    await waitFor(() => {
      expect(updateDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should not show API configuration section for admin role', async () => {
    const { getDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('General Settings')).toBeInTheDocument();
    });

    expect(screen.queryByText('API Configuration')).not.toBeInTheDocument();
  });
});

describe('SystemSettings - Super Admin Role', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    
    // Mock super admin role
    const AdminContext = await import('../../context/AdminContext');
    vi.mocked(AdminContext.useAdmin).mockReturnValue({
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
      hasRole: () => true,
      loading: false,
      error: null,
    });
  });

  it('should show API configuration section for super admin', async () => {
    const { getDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('API Configuration')).toBeInTheDocument();
    });
  });

  it('should update API key', async () => {
    const user = userEvent.setup();
    const { getDoc, updateDoc, addDoc } = await import('firebase/firestore');
    
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    vi.mocked(updateDoc).mockResolvedValue(undefined);
    vi.mocked(addDoc).mockResolvedValue({ id: 'log-123' } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('API Configuration')).toBeInTheDocument();
    });

    const apiKeyInput = screen.getByPlaceholderText('Enter new API key');
    await user.type(apiKeyInput, 'new-api-key-123');

    const updateButtons = screen.getAllByText('Update');
    const apiUpdateButton = updateButtons[updateButtons.length - 1];
    await user.click(apiUpdateButton);

    await waitFor(() => {
      expect(updateDoc).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalled();
    });
  });

  it('should toggle API key visibility', async () => {
    const user = userEvent.setup();
    const { getDoc } = await import('firebase/firestore');
    
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('API Configuration')).toBeInTheDocument();
    });

    const apiKeyInput = screen.getByPlaceholderText('Enter new API key') as HTMLInputElement;
    expect(apiKeyInput.type).toBe('password');

    const toggleButtons = screen.getAllByRole('button');
    const eyeButton = toggleButtons.find(btn => btn.querySelector('svg'));
    
    if (eyeButton) {
      await user.click(eyeButton);
      await waitFor(() => {
        expect(apiKeyInput.type).toBe('text');
      });
    }
  });
});

describe('SystemSettings - Support Admin Role', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    
    // Mock support admin role
    const AdminContext = await import('../../context/AdminContext');
    vi.mocked(AdminContext.useAdmin).mockReturnValue({
      adminUser: {
        uid: 'support-123',
        email: 'support@example.com',
        displayName: 'Support Admin',
        role: 'support_admin',
        lastLogin: new Date(),
      },
      role: 'support_admin',
      permissions: ['view_only'],
      hasPermission: (perm: string) => perm === 'view_only',
      hasRole: () => true,
      loading: false,
      error: null,
    });
  });

  it('should show settings in read-only mode for support admin', async () => {
    const { getDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('General Settings')).toBeInTheDocument();
    });

    const inputs = screen.getAllByRole('spinbutton');
    inputs.forEach(input => {
      expect(input).toBeDisabled();
    });
  });

  it('should not show update buttons for support admin', async () => {
    const { getDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      data: () => mockSettings,
    } as any);

    render(<SystemSettings />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText('General Settings')).toBeInTheDocument();
    });

    expect(screen.queryByText('Update Rate Limits')).not.toBeInTheDocument();
    expect(screen.queryByText('Update')).not.toBeInTheDocument();
  });
});
