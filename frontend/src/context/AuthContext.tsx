import React, { createContext, useState, useEffect, useContext } from 'react';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: string;
  avatar: string;
  xp: number;
  streak: number;
  virtualCash: number;
  certificates: string | null;
  emailVerified: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, avatar: string) => Promise<void>;
  logout: () => void;
  updateAvatar: (avatarName: string) => Promise<void>;
  resetPortfolio: () => Promise<void>;
  apiFetch: <T>(url: string, options?: RequestInit) => Promise<T>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // General Fetch API interceptor
  const apiFetch = async <T,>(url: string, options: RequestInit = {}): Promise<T> => {
    const headers = new Headers(options.headers || {});
    
    // Add JWT Token if available
    const activeToken = token || localStorage.getItem('token');
    if (activeToken) {
      headers.set('Authorization', `Bearer ${activeToken}`);
    }
    
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const baseUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${baseUrl}${url}`, config);
      
      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = text;
      }

      if (!response.ok) {
        if (response.status === 401) {
          logout();
          throw new Error('Session expired. Please login again.');
        }
        if (response.status === 403) {
          throw new Error('Access denied. You do not have permission to access this resource (403).');
        }
        if (response.status === 404) {
          throw new Error(`The requested endpoint '${url}' was not found on the server (404).`);
        }
        if (response.status === 422) {
          throw new Error(data?.error || data?.message || 'Validation error: The submitted data is invalid (422).');
        }
        if (response.status >= 500) {
          if (data?.error && data.error.includes('Backend API URL is not configured')) {
            throw new Error('Backend API URL is not configured. Please set the BACKEND_API_URL or VITE_API_URL environment variable in your Vercel project settings.');
          }
          const errMsg = data?.error || data?.message || '';
          if (errMsg.toLowerCase().includes('sql') || errMsg.toLowerCase().includes('database') || errMsg.toLowerCase().includes('connection')) {
            throw new Error('Database error: The server is temporarily unable to query the database.');
          }
          throw new Error(data?.error || data?.message || `Internal Server Error: The server encountered a problem (Status ${response.status}).`);
        }
        throw new Error(data?.error || data?.message || `HTTP error! status: ${response.status}`);
      }

      return data as T;
    } catch (error: any) {
      console.error('API Fetch Error:', error.message);
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        throw new Error('Backend server is unreachable. Please check your internet connection or verify the backend server is running.');
      }
      throw error;
    }
  };

  const refreshProfile = async () => {
    if (!token && !localStorage.getItem('token')) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const profile = await apiFetch<UserProfile>('/api/auth/profile');
      setUser(profile);
    } catch (e) {
      console.error('Failed to fetch profile', e);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const data = await apiFetch<{ token: string } & UserProfile>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser({
        id: data.id,
        username: data.username,
        email: data.email,
        role: data.role,
        avatar: data.avatar,
        xp: data.xp,
        streak: data.streak,
        virtualCash: data.virtualCash,
        certificates: data.certificates,
        emailVerified: data.emailVerified,
      });
    } catch (e) {
      setLoading(false);
      throw e;
    }
  };

  const register = async (username: string, email: string, password: string, avatar: string) => {
    await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, avatar }),
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setLoading(false);
  };

  const updateAvatar = async (avatarName: string) => {
    const data = await apiFetch<{ avatar: string }>('/api/auth/profile/avatar', {
      method: 'PUT',
      body: JSON.stringify({ avatar: avatarName }),
    });
    if (user) {
      setUser({ ...user, avatar: data.avatar });
    }
  };

  const resetPortfolio = async () => {
    await apiFetch('/api/auth/portfolio/reset', { method: 'POST' });
    await refreshProfile();
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateAvatar,
      resetPortfolio,
      apiFetch,
      refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
