import { User, RegisterData, ApiResponse } from '../types';
import { mockUser } from '../utils/mockData';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
const USE_MOCK_DATA = process.env.NODE_ENV === 'development';

class AuthService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('token');
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'An error occurred');
    }

    return response.json();
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simple mock validation
      if (email === 'test@example.com' && password === 'password') {
        return {
          user: mockUser,
          token: 'mock-jwt-token',
        };
      } else {
        throw new Error('Invalid email or password');
      }
    }

    const response = await this.request<ApiResponse<{ user: User; token: string }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    return response.data;
  }

  async register(userData: RegisterData): Promise<{ user: User; token: string }> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simple mock validation
      if (userData.email && userData.password && userData.username) {
        const newUser: User = {
          ...mockUser,
          id: Date.now().toString(),
          username: userData.username,
          email: userData.email,
        };
        
        return {
          user: newUser,
          token: 'mock-jwt-token',
        };
      } else {
        throw new Error('All fields are required');
      }
    }

    const response = await this.request<ApiResponse<{ user: User; token: string }>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    return response.data;
  }

  async verifyToken(): Promise<User> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return mockUser;
    }

    const response = await this.request<ApiResponse<User>>('/auth/verify');
    return response.data;
  }

  async logout(): Promise<void> {
    await this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async loginWithGoogle(googleCredential: string): Promise<{ user: User; token: string }> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 600));
      return {
        user: mockUser,
        token: 'mock-jwt-token-from-google',
      };
    }

    const response = await this.request<ApiResponse<{ user: User; token: string }>>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential: googleCredential }),
    });

    return response.data;
  }
}

export const authService = new AuthService();
