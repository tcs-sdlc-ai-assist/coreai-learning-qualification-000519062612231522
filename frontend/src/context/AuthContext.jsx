import { createContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { login as apiLogin } from '../services/api.js';

export const AuthContext = createContext(null);

/**
 * Decode the payload section of a JWT token.
 * @param {string} token - JWT string
 * @returns {{ id: string|number, email: string, role: string }}
 */
function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    return { id: decoded.id, email: decoded.email, role: decoded.role };
  } catch (_e) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('authToken'));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) {
        setUser(decoded);
      } else {
        // Token is malformed — clear it
        localStorage.removeItem('authToken');
        setToken(null);
        setUser(null);
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Log in with email and password.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<void>}
   */
  async function login(email, password) {
    try {
      const data = await apiLogin(email, password);
      const newToken = data.token;
      localStorage.setItem('authToken', newToken);
      const decoded = decodeToken(newToken);
      setToken(newToken);
      setUser(decoded);
    } catch (error) {
      // Re-throw so callers (e.g. login page) can display the error
      throw error;
    }
  }

  function logout() {
    localStorage.removeItem('authToken');
    setUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, isAuthenticated: !!token }}
    >
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
