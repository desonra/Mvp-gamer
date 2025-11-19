import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage and validate token
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
          // Validate token by fetching current user
          const response = await authAPI.getCurrentUser();
          setCurrentUser(response.data.user);
          setUserData(response.data.user);
        }
      } catch (error) {
        console.error('Error loading user:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Register new user
  async function signup(email, password, displayName) {
    try {
      const response = await authAPI.register({ email, password, displayName });
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setCurrentUser(user);
      setUserData(user);

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  // Login
  async function login(email, password) {
    try {
      const response = await authAPI.login({ email, password });
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setCurrentUser(user);
      setUserData(user);

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  // Logout
  async function logout() {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setCurrentUser(null);
      setUserData(null);
    }
  }

  // Load user data
  async function loadUserData() {
    try {
      const response = await userAPI.getProfile();
      const user = response.data.user;
      
      setUserData(user);
      setCurrentUser(user);
      
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }

  const value = {
    currentUser,
    userData,
    signup,
    login,
    logout,
    loadUserData
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
