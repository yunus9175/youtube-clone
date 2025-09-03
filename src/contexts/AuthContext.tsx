import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AuthContextType, User, RegisterData } from '../types';
import { loadGoogleIdentityScript, promptGoogleCredential, interactiveGoogleCredential, requestYouTubeAccessToken, storeYouTubeAccessToken } from '../utils/google';
import { authService } from '../services/authService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token and get user data
      authService.verifyToken()
        .then(userData => {
          setUser(userData);
          setIsAuthenticated(true);
        })
        .catch(() => {
          localStorage.removeItem('token');
        });
    }
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      const { user: userData, token } = await authService.login(email, password);
      localStorage.setItem('token', token);
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      throw error;
    }
  };

  const logout = (): void => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
  };

  const register = async (userData: RegisterData): Promise<void> => {
    try {
      const { user: newUser, token } = await authService.register(userData);
      localStorage.setItem('token', token);
      setUser(newUser);
      setIsAuthenticated(true);
    } catch (error) {
      throw error;
    }
  };

  const loginWithGoogle = async (): Promise<void> => {
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
    if (!clientId) throw new Error('Google Client ID not configured');

    await loadGoogleIdentityScript();
    let credential: string;
    try {
      credential = await promptGoogleCredential(clientId);
    } catch (e) {
      // One Tap was closed or blocked; fall back to rendering a button
      credential = await interactiveGoogleCredential(clientId, 'googleButtonContainer');
    }
    const { user: userData, token } = await authService.loginWithGoogle(credential);
    localStorage.setItem('token', token);
    setUser(userData);
    setIsAuthenticated(true);

    // Optionally request YouTube OAuth access token for logged-in user
    const ytScopes = ['https://www.googleapis.com/auth/youtube.readonly'];
    try {
      const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
      if (clientId) {
        const ytToken = await requestYouTubeAccessToken(clientId, ytScopes);
        storeYouTubeAccessToken(ytToken.accessToken, ytToken.expiresIn);
      }
    } catch (e) {
      // Non-fatal: user can still browse with API key; token can be requested later when needed
      console.warn('YouTube OAuth token not granted:', e);
    }
  };

  const contextValue: AuthContextType = {
    user,
    isAuthenticated,
    login,
    logout,
    register,
    loginWithGoogle,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
