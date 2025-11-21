import { vi } from 'vitest';
import type { User as FirebaseUser } from 'firebase/auth';
import type { User, Alert, AdminRole } from '../../types/admin';
import { Timestamp } from 'firebase/firestore';

// Mock Firebase Auth User
export const createMockFirebaseUser = (overrides?: Partial<FirebaseUser>): Partial<FirebaseUser> => ({
  uid: 'test-user-id',
  email: 'test@example.com',
  displayName: 'Test User',
  emailVerified: true,
  ...overrides,
});

// Mock Admin User
export const createMockAdminUser = (role: AdminRole = 'admin') => ({
  uid: 'admin-user-id',
  email: 'admin@example.com',
  displayName: 'Admin User',
  role,
  lastLogin: new Date(),
});

// Mock Regular User
export const createMockUser = (overrides?: Partial<User>): User => ({
  uid: 'user-123',
  email: 'user@example.com',
  displayName: 'John Doe',
  photoURL: null,
  createdAt: Timestamp.now(),
  lastLogin: Timestamp.now(),
  isBlocked: false,
  role: 'user',
  savedLocations: [],
  searchHistory: [],
  preferences: {
    temperatureUnit: 'celsius',
    theme: 'system',
    notifications: true,
  },
  ...overrides,
});

// Mock Alert
export const createMockAlert = (overrides?: Partial<Alert>): Alert => ({
  id: 'alert-123',
  title: 'Test Alert',
  message: 'This is a test alert message',
  severity: 'info',
  isActive: true,
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now(),
  createdBy: 'admin-user-id',
  scheduledFor: null,
  expiresAt: null,
  targetUsers: 'all',
  ...overrides,
});

// Mock Firestore functions
export const mockFirestore = {
  collection: vi.fn(),
  doc: vi.fn(),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
};

// Mock Auth functions
export const mockAuth = {
  currentUser: null as Partial<FirebaseUser> | null,
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChanged: vi.fn(),
};
