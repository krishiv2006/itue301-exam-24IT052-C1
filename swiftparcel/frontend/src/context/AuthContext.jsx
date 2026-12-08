import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

function readStoredCustomer() {
  try {
    const raw = localStorage.getItem('customer');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(readStoredCustomer);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [role, setRole] = useState(() => localStorage.getItem('role'));

  const login = ({ customer: nextCustomer, token: nextToken, role: nextRole }) => {
    setCustomer(nextCustomer);
    setToken(nextToken);
    setRole(nextRole);
    if (nextToken) localStorage.setItem('token', nextToken);
    if (nextRole) localStorage.setItem('role', nextRole);
    if (nextCustomer) localStorage.setItem('customer', JSON.stringify(nextCustomer));
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('customer');
  };

  const value = useMemo(
    () => ({ customer, token, role, login, logout }),
    [customer, token, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
