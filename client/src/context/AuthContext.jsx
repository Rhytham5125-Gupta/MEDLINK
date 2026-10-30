import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('medilink_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [activeHospital, setActiveHospital] = useState(() => {
    return localStorage.getItem('medilink_hospital') || 'hosp-1';
  });

  const login = async ({ role, email, password, uhid }) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, email, password, uhid })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(err.error || 'Login failed');
    }

    const data = await res.json();
    setUser(data.user);
    localStorage.setItem('medilink_user', JSON.stringify(data.user));
    localStorage.setItem('medilink_token', data.token);
    if (data.user.hospital_id) {
      setActiveHospital(data.user.hospital_id);
      localStorage.setItem('medilink_hospital', data.user.hospital_id);
    }
    return data.user;
  };

  const loginWithGoogle = async (googleData) => {
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(googleData)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Google authentication failed' }));
      throw new Error(err.error || 'Google authentication failed');
    }

    const data = await res.json();
    setUser(data.user);
    localStorage.setItem('medilink_user', JSON.stringify(data.user));
    localStorage.setItem('medilink_token', data.token);
    if (data.user.hospital_id) {
      setActiveHospital(data.user.hospital_id);
      localStorage.setItem('medilink_hospital', data.user.hospital_id);
    }
    return data.user;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('medilink_user');
    localStorage.removeItem('medilink_token');
  };

  const setHospital = (hospId) => {
    setActiveHospital(hospId);
    localStorage.setItem('medilink_hospital', hospId);
  };

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, logout, activeHospital, setHospital }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
