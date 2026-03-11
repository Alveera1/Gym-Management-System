import React, { createContext, useContext, useState, useEffect } from 'react';
import { useGetMe } from '@workspace/api-client-react';
import type { UserProfile } from '@workspace/api-client-react/src/generated/api.schemas';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(localStorage.getItem('gym_token'));
  
  // Only try to fetch the user if we have a token
  const { data: user, isLoading: isFetchingUser, error } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  const login = (newToken: string) => {
    localStorage.setItem('gym_token', newToken);
    setTokenState(newToken);
  };

  const logout = () => {
    localStorage.removeItem('gym_token');
    setTokenState(null);
    window.location.href = '/login';
  };

  // Handle case where token is invalid
  useEffect(() => {
    if (error) {
      logout();
    }
  }, [error]);

  const isLoading = token ? isFetchingUser : false;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
