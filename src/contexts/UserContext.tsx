import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';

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
}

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
    const stored = localStorage.getItem('insurevisor_user');
    return stored ? JSON.parse(stored) : defaultUser;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('insurevisor_auth') === 'true';
  });

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      if (updates.name) {
        updated.initials = generateInitials(updates.name);
      }
      localStorage.setItem('insurevisor_user', JSON.stringify(updated));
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
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('insurevisor_user', JSON.stringify(newUser));
    localStorage.setItem('insurevisor_auth', 'true');
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    localStorage.removeItem('insurevisor_auth');
    localStorage.removeItem('insurevisor_user');
    toast.success('Logged out successfully');
  }, []);

  return (
    <UserContext.Provider value={{ user, isAuthenticated, updateUser, login, logout }}>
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
