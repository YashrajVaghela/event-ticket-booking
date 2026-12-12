import { createContext, useContext, useState } from 'react';
import client from '../api/client';

// The "auth context" keeps the logged-in user in one place,
// so every page can read it with useAuth().
const AuthContext = createContext(null);

// Read the saved user from the browser, or null if nobody is logged in.
function loadSavedUser() {
  const saved = localStorage.getItem('user');
  if (saved) {
    return JSON.parse(saved);
  }
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSavedUser);

  async function login(email, password) {
    const response = await client.post('/auth/login', { email, password });
    // Save the token and user, so a page refresh keeps us logged in.
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    setUser(response.data.user);
  }

  async function register(name, email, password) {
    await client.post('/auth/register', { name, email, password });
    await login(email, password);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  const isAdmin = user !== null && user.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Use this in any component: const { user, login } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
