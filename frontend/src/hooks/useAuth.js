import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Custom hook to access the authentication context.
 * @returns {{ user: object|null, token: string|null, login: Function, logout: Function, isAuthenticated: boolean }}
 */
export function useAuth() {
  return useContext(AuthContext);
}
