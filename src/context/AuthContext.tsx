// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, googleProvider, db, app } from '../firebase';
import {
  type User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithPopup,
  sendPasswordResetEmail,
  updatePassword,
  type UserCredential,
} from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { generateOTP, storeOTP, verifyOTP, resendOTP } from '../lib/otp';
import { httpsCallable } from 'firebase/functions';
import { getFunctions } from 'firebase/functions';

// Define types for context value
interface AuthContextProps {
  user: User | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<UserCredential | void>;
  signInWithGoogle: () => Promise<UserCredential | void>;
  signUp: (email: string, password: string) => Promise<UserCredential | void>;
  sendEmailVerificationLink: () => Promise<void>;
  sendOTP: (email: string) => Promise<void>;
  verifyOTP: (email: string, code: string) => Promise<boolean>;
  resendOTP: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Helper to log login audit
  const logLogin = async (firebaseUser: User) => {
    try {
      await addDoc(collection(db, 'users', firebaseUser.uid, 'loginLogs'), {
        email: firebaseUser.email,
        provider: firebaseUser.providerData[0]?.providerId,
        timestamp: serverTimestamp(),
      });
    } catch (e) {
      // Optional: handle/report logging error
    }
  };

  // Email/password sign in
  const signIn = async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      setUser(result.user);
      await logLogin(result.user);
      return result;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Google sign in
  const signInWithGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      await logLogin(result.user);
      return result;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Register with email/password
  const signUp = async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      setUser(result.user);
      // Don't send email verification link, use OTP instead
      return result;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Send verification email
  const sendEmailVerificationLink = async () => {
    if (auth.currentUser)
      return sendEmailVerification(auth.currentUser);
    else
      throw new Error('No user signed in');
  };

  // Send OTP to email
  const sendOTP = async (email: string) => {
    setError(null);
    setLoading(true);
    try {
      const code = generateOTP();
      await storeOTP(email, code);
      
      // Try to use Cloud Function if available, otherwise log (for development)
      try {
        const functions = getFunctions(app);
        const sendOTPEmail = httpsCallable(functions, 'sendOTPEmail');
        await sendOTPEmail({ email, code });
      } catch (funcError: any) {
        // Cloud Function not available - log OTP for development
        console.log('OTP for', email, ':', code);
        console.warn('Cloud Function not set up. OTP:', code, 'For email:', email);
        // In production, you should set up a Cloud Function or use Firebase Extensions
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const verifyOTPCode = async (email: string, code: string): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const result = await verifyOTP(email, code);
      if (result.valid && auth.currentUser) {
        // Mark email as verified in Firebase Auth
        // Note: Firebase doesn't have a direct API to mark email as verified
        // We'll use a custom claim or just trust the OTP verification
        // For now, we'll just allow the user to proceed
        return true;
      } else {
        setError(result.message || 'Invalid OTP');
        return false;
      }
    } catch (err: any) {
      setError(err.message || 'Failed to verify OTP');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const resendOTPCode = async (email: string) => {
    setError(null);
    setLoading(true);
    try {
      const code = await resendOTP(email);
      
      // Try to use Cloud Function if available
      try {
        const functions = getFunctions(app);
        const sendOTPEmail = httpsCallable(functions, 'sendOTPEmail');
        await sendOTPEmail({ email, code });
      } catch (funcError: any) {
        // Cloud Function not available - log OTP for development
        console.log('Resent OTP for', email, ':', code);
        console.warn('Cloud Function not set up. Resent OTP:', code);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const signOutUser = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Password reset
  const resetPassword = async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Change password
  const changePassword = async (newPassword: string) => {
    if (!auth.currentUser) throw new Error("No user found");
    setLoading(true);
    setError(null);
    try {
      await updatePassword(auth.currentUser, newPassword);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextProps = {
    user,
    loading,
    error,
    signIn,
    signInWithGoogle,
    signUp,
    sendEmailVerificationLink,
    sendOTP,
    verifyOTP: verifyOTPCode,
    resendOTP: resendOTPCode,
    signOutUser,
    resetPassword,
    changePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for consuming context
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
