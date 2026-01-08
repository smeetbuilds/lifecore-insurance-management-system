import React, { createContext, useContext, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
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
  updateUser: (updates: Partial<User>) => void;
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

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(defaultUser);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      // Auto-generate initials from name if name changed
      if (updates.name) {
        const names = updates.name.trim().split(' ');
        updated.initials = names.length >= 2 
          ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase()
          : names[0].substring(0, 2).toUpperCase();
      }
      return updated;
    });
    toast.success('Profile updated successfully');
  }, []);

  const logout = useCallback(() => {
    toast.success('Logged out successfully');
    // In a real app, this would clear auth tokens and redirect to login
    window.location.href = '/';
  }, []);

  return (
    <UserContext.Provider value={{ user, updateUser, logout }}>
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
