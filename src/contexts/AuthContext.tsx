import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

interface User {
  id: string;
  fullName: string;
  personalNumber: string;
  role: 'soldier' | 'commander' | 'maintenance';
}

interface AuthContextType {
  user: User | null;
  login: (personalNumber: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

interface SignupData {
  fullName: string;
  personalNumber: string;
  password: string;
  role: 'soldier' | 'commander' | 'maintenance';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    console.log('Initial load - Token:', token);
    console.log('Initial load - User:', userData);
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    
    setLoading(false);
  }, []);

  const login = async (personalNumber: string, password: string) => {
    try {
      console.log('Attempting login for:', personalNumber);
      
      const response = await api.post('/auth/login', { personalNumber, password });
      console.log('Login response:', response.data);
      
      const { access_token, user: userData } = response.data;
      
      if (!access_token || !userData) {
        throw new Error('Invalid response from server');
      }
      
      console.log('Token received:', access_token);
      console.log('User data received:', userData);
      
      // Save to localStorage
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Verify saved
      console.log('Verification - Token saved:', localStorage.getItem('token'));
      console.log('Verification - User saved:', localStorage.getItem('user'));
      
      // Set axios default header
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      // Update state
      setUser(userData);
      
      // Navigate based on role
      switch (userData.role) {
        case 'soldier':
          navigate('/soldier');
          break;
        case 'commander':
          navigate('/commander');
          break;
        case 'maintenance':
          navigate('/maintenance');
          break;
        default:
          navigate('/');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      console.error('Error response:', error.response?.data);
      throw new Error(error.response?.data?.message || 'שגיאה בהתחברות');
    }
  };

  const signup = async (data: SignupData) => {
    try {
      console.log('Attempting signup:', data);
      
      const response = await api.post('/auth/signup', data);
      console.log('Signup response:', response.data);
      
      const { access_token, user: userData } = response.data;
      
      if (!access_token || !userData) {
        throw new Error('Invalid response from server');
      }
      
      // Save to localStorage
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Set axios default header
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      // Update state
      setUser(userData);
      
      // Navigate based on role
      switch (userData.role) {
        case 'soldier':
          navigate('/soldier');
          break;
        case 'commander':
          navigate('/commander');
          break;
        case 'maintenance':
          navigate('/maintenance');
          break;
        default:
          navigate('/');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      console.error('Error response:', error.response?.data);
      throw new Error(error.response?.data?.message || 'שגיאה בהרשמה');
    }
  };

  const logout = () => {
    console.log('Logging out...');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};