// src/lib/otp.ts
// OTP generation and verification utilities

import { db } from '../firebase';
import { doc, setDoc, getDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

export interface OTPData {
  code: string;
  email: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}

const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;

/**
 * Generate a random 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store OTP in Firestore
 */
export async function storeOTP(email: string, code: string): Promise<void> {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRY_MINUTES);

  // Store with expiration timestamp for easy comparison
  const otpRef = doc(db, 'otps', email);
  await setDoc(otpRef, {
    code,
    email,
    attempts: 0,
    createdAt: serverTimestamp(),
    expiresAtTimestamp: expiresAt.getTime(), // Use timestamp for client-side comparison
  });
}

/**
 * Verify OTP from Firestore
 */
export async function verifyOTP(email: string, code: string): Promise<{ valid: boolean; message?: string }> {
  const otpRef = doc(db, 'otps', email);
  const otpDoc = await getDoc(otpRef);

  if (!otpDoc.exists()) {
    return { valid: false, message: 'OTP not found or expired' };
  }

  const otpData = otpDoc.data();
  const expiresAtTimestamp = otpData.expiresAtTimestamp;
  const attempts = otpData.attempts || 0;

  // Check if expired
  if (expiresAtTimestamp < Date.now()) {
    await deleteDoc(otpRef);
    return { valid: false, message: 'OTP has expired' };
  }

  // Check max attempts
  if (attempts >= MAX_ATTEMPTS) {
    await deleteDoc(otpRef);
    return { valid: false, message: 'Maximum verification attempts exceeded' };
  }

  // Verify code
  if (otpData.code !== code) {
    // Increment attempts
    await setDoc(otpRef, { attempts: attempts + 1 }, { merge: true });
    return { valid: false, message: 'Invalid OTP code' };
  }

  // OTP is valid, delete it
  await deleteDoc(otpRef);
  return { valid: true };
}

/**
 * Resend OTP (generate new one)
 */
export async function resendOTP(email: string): Promise<string> {
  const newCode = generateOTP();
  await storeOTP(email, newCode);
  return newCode;
}

