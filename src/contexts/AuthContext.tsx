import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  getAdditionalUserInfo,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '@/src/lib/firebase';
import { clampNumber, sanitizeString, VALIDATION_LIMITS } from '@/src/lib/validation';

export interface UserProfileData {
  uid: string;
  displayName: string;
  photoURL: string;
  university: string;
  major: string;
  semester: string;
  dailyGoalMinutes: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserPrivateData {
  uid: string;
  email: string;
  emailVerified: boolean;
  authProvider: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfileData | null;
  privateInfo: UserPrivateData | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  isNewRegistration: boolean;
  authModalMode: 'signup' | 'login' | null;
  openAuthModal: (mode: 'signup' | 'login') => void;
  closeAuthModal: () => void;
  clearAuthError: () => void;
  dismissWelcomeBanner: () => void;
  signUpWithGmail: () => Promise<boolean>;
  loginWithGmail: () => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfilePreferences: (updates: {
    displayName: string;
    university: string;
    major: string;
    semester: string;
    dailyGoalMinutes: number;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateData | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isNewRegistration, setIsNewRegistration] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signup' | 'login' | null>(null);

  const ensureUserRecords = async (firebaseUser: User, markAsNewIfMissing: boolean) => {
    const profileRef = doc(db, 'users', firebaseUser.uid);
    const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');

    try {
      const [profileSnap, privateSnap] = await Promise.all([
        getDoc(profileRef),
        getDoc(privateRef),
      ]);

      if (!profileSnap.exists() || !privateSnap.exists()) {
        const batch = writeBatch(db);
        const safeName =
          sanitizeString(
            firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
            VALIDATION_LIMITS.displayNameMax
          ) || 'Student';
        const safePhoto = sanitizeString(firebaseUser.photoURL || '', VALIDATION_LIMITS.photoUrlMax);
        const safeEmail = sanitizeString(
          firebaseUser.email || `${firebaseUser.uid}@gmail.com`,
          VALIDATION_LIMITS.emailMax
        );

        if (!profileSnap.exists()) {
          const initialProfile = {
            uid: firebaseUser.uid,
            displayName: safeName,
            photoURL: safePhoto,
            university: '',
            major: 'Computer Science & Engineering',
            semester: 'Semester 4',
            dailyGoalMinutes: 120,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          batch.set(profileRef, initialProfile);
        }

        if (!privateSnap.exists()) {
          batch.set(privateRef, {
            uid: firebaseUser.uid,
            email: safeEmail,
            emailVerified: Boolean(firebaseUser.emailVerified),
            authProvider: firebaseUser.providerData[0]?.providerId || 'google.com',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
        if (markAsNewIfMissing) {
          setIsNewRegistration(true);
        }
      }

      const [freshProfileSnap, freshPrivateSnap] = await Promise.all([
        getDoc(profileRef),
        getDoc(privateRef),
      ]);

      if (freshProfileSnap.exists()) {
        setProfile(freshProfileSnap.data() as UserProfileData);
      }
      if (freshPrivateSnap.exists()) {
        setPrivateInfo(freshPrivateSnap.data() as UserPrivateData);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const profileRef = doc(db, 'users', firebaseUser.uid);
          const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');
          const [profileSnap, privateSnap] = await Promise.all([
            getDoc(profileRef),
            getDoc(privateRef),
          ]);
          if (profileSnap.exists() && privateSnap.exists()) {
            setProfile(profileSnap.data() as UserProfileData);
            setPrivateInfo(privateSnap.data() as UserPrivateData);
          } else {
            await ensureUserRecords(firebaseUser, false);
          }
        } catch (err) {
          console.error('Failed to hydrate user profile:', err);
        }
      } else {
        setProfile(null);
        setPrivateInfo(null);
        setIsNewRegistration(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleGmailAuth = async (intent: 'signup' | 'login'): Promise<boolean> => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const additionalInfo = getAdditionalUserInfo(result);
      const createdNow = Boolean(additionalInfo?.isNewUser);
      await ensureUserRecords(result.user, createdNow || intent === 'signup');
      if (createdNow) {
        setIsNewRegistration(true);
      }
      setAuthModalMode(null);
      return true;
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in popup was closed before completion. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Browser blocked the Gmail sign-in popup. Please allow popups for this site.');
      } else {
        setAuthError(
          error instanceof Error ? error.message : 'Unable to authenticate with Gmail right now.'
        );
      }
      return false;
    } finally {
      setAuthBusy(false);
    }
  };

  const signUpWithGmail = () => handleGmailAuth('signup');
  const loginWithGmail = () => handleGmailAuth('login');

  const logout = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setProfile(null);
      setPrivateInfo(null);
      setIsNewRegistration(false);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Failed to sign out.');
    } finally {
      setAuthBusy(false);
    }
  };

  const updateProfilePreferences = async (updates: {
    displayName: string;
    university: string;
    major: string;
    semester: string;
    dailyGoalMinutes: number;
  }) => {
    if (!user) return;
    const profileRef = doc(db, 'users', user.uid);
    const payload = {
      displayName:
        sanitizeString(updates.displayName, VALIDATION_LIMITS.displayNameMax) || 'Student',
      university: sanitizeString(updates.university, VALIDATION_LIMITS.universityMax),
      major: sanitizeString(updates.major, VALIDATION_LIMITS.majorMax),
      semester: sanitizeString(updates.semester, VALIDATION_LIMITS.semesterMax),
      dailyGoalMinutes: Math.round(
        clampNumber(
          updates.dailyGoalMinutes,
          VALIDATION_LIMITS.dailyGoalMin,
          VALIDATION_LIMITS.dailyGoalMax
        )
      ),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(profileRef, payload);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              ...payload,
              updatedAt: Timestamp.now(),
            }
          : prev
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        privateInfo,
        authReady,
        authBusy,
        authError,
        isNewRegistration,
        authModalMode,
        openAuthModal: (mode) => {
          setAuthError(null);
          setAuthModalMode(mode);
        },
        closeAuthModal: () => {
          setAuthError(null);
          setAuthModalMode(null);
        },
        clearAuthError: () => setAuthError(null),
        dismissWelcomeBanner: () => setIsNewRegistration(false),
        signUpWithGmail,
        loginWithGmail,
        logout,
        updateProfilePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
