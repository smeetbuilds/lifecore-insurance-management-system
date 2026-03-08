import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { hasPermission, canAccessRoute, type Permission, type AppRole } from '@/lib/rbac';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  initials: string;
}

interface UserContextType {
  user: User;
  isAuthenticated: boolean;
  updateUser: (updates: Partial<User>) => void;
  login: (credentials: { name: string; email: string; role: string }) => void;
  logout: () => void;
  can: (permission: Permission) => boolean;
  canAccess: (path: string) => boolean;
  sessionExpiresAt: number | null;
}

const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'scroll', 'touchstart'];
// Simple integrity token to prevent trivial localStorage manipulation
const INTEGRITY_SEED = 'iv_s3cur1ty_2024';
const computeIntegrity = (data: string): string => {
  let hash = 0;
  const str = INTEGRITY_SEED + data;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(36);
};

const defaultUser: User = {
  id: '1',
  name: 'John Doe',
  email: 'john.doe@insurevisor.com',
  role: 'Senior Underwriter',
  initials: 'JD',
};

const UserContext = createContext<UserContextType | undefined>(undefined);

const generateInitials = (name: string) => {
  const names = name.trim().split(' ');
  return names.length >= 2
    ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase()
    : names[0].substring(0, 2).toUpperCase();
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(() => {
    try {
      const stored = localStorage.getItem('insurevisor_user');
      const storedHash = localStorage.getItem('insurevisor_integrity');
      if (stored && storedHash && computeIntegrity(stored) === storedHash) {
        return JSON.parse(stored);
      }
      // Clear tampered data
      localStorage.removeItem('insurevisor_user');
      localStorage.removeItem('insurevisor_auth');
      localStorage.removeItem('insurevisor_integrity');
    } catch { /* ignore parse errors */ }
    return defaultUser;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const authFlag = localStorage.getItem('insurevisor_auth') === 'true';
    const stored = localStorage.getItem('insurevisor_user');
    const storedHash = localStorage.getItem('insurevisor_integrity');
    // Only trust auth if integrity check passes
    if (authFlag && stored && storedHash) {
      return computeIntegrity(stored) === storedHash;
    }
    return false;
  });
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(() => {
    const stored = localStorage.getItem('insurevisor_session_expires');
    return stored ? Number(stored) : null;
  });

  const logoutRef = useRef<() => void>();

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setSessionExpiresAt(null);
    localStorage.removeItem('insurevisor_auth');
    localStorage.removeItem('insurevisor_user');
    localStorage.removeItem('insurevisor_session_expires');
    localStorage.removeItem('insurevisor_integrity');
    toast.success('Logged out successfully');
  }, []);

  logoutRef.current = logout;

  // Session timeout & activity tracking
  useEffect(() => {
    if (!isAuthenticated) return;

    const resetTimer = () => {
      const newExpiry = Date.now() + SESSION_TIMEOUT_MS;
      setSessionExpiresAt(newExpiry);
      localStorage.setItem('insurevisor_session_expires', String(newExpiry));
    };

    // Check if session already expired
    if (sessionExpiresAt && Date.now() > sessionExpiresAt) {
      toast.error('Session expired', { description: 'Please log in again' });
      logoutRef.current?.();
      return;
    }

    // Set initial timer
    resetTimer();

    // Track activity
    ACTIVITY_EVENTS.forEach(evt => window.addEventListener(evt, resetTimer, { passive: true }));

    // Check expiry periodically
    const interval = setInterval(() => {
      const expires = Number(localStorage.getItem('insurevisor_session_expires') || 0);
      if (expires && Date.now() > expires) {
        toast.error('Session expired due to inactivity', { description: 'Please log in again' });
        logoutRef.current?.();
      }
    }, 60000); // Check every minute

    return () => {
      ACTIVITY_EVENTS.forEach(evt => window.removeEventListener(evt, resetTimer));
      clearInterval(interval);
    };
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      if (updates.name) {
        updated.initials = generateInitials(updates.name);
      }
      const serialized = JSON.stringify(updated);
      localStorage.setItem('insurevisor_user', serialized);
      localStorage.setItem('insurevisor_integrity', computeIntegrity(serialized));
      return updated;
    });
    toast.success('Profile updated successfully');
  }, []);

  const login = useCallback((credentials: { name: string; email: string; role: string }) => {
    const newUser: User = {
      id: Date.now().toString(),
      name: credentials.name,
      email: credentials.email,
      role: credentials.role,
      initials: generateInitials(credentials.name),
    };
    const expiry = Date.now() + SESSION_TIMEOUT_MS;
    const serialized = JSON.stringify(newUser);
    setUser(newUser);
    setIsAuthenticated(true);
    setSessionExpiresAt(expiry);
    localStorage.setItem('insurevisor_user', serialized);
    localStorage.setItem('insurevisor_auth', 'true');
    localStorage.setItem('insurevisor_session_expires', String(expiry));
    localStorage.setItem('insurevisor_integrity', computeIntegrity(serialized));
  }, []);

  const can = useCallback((permission: Permission): boolean => {
    return hasPermission(user.role, permission);
  }, [user.role]);

  const canAccess = useCallback((path: string): boolean => {
    return canAccessRoute(user.role, path);
  }, [user.role]);

  return (
    <UserContext.Provider value={{ user, isAuthenticated, updateUser, login, logout, can, canAccess, sessionExpiresAt }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
