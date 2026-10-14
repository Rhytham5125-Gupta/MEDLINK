import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRole, portalName }) {
  const { user, login } = useAuth();
  const location = useLocation();

  // If not logged in or wrong role, redirect to login page with portal parameter
  if (!user) {
    return <Navigate to={`/login?portal=${allowedRole}`} state={{ from: location }} replace />;
  }

  // Allow super_admin or matching role
  if (allowedRole && user.role !== allowedRole && user.role !== 'super_admin') {
    return (
      <div style={{ padding: '3rem 1.5rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
        <div className="card">
          <h2 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Portal Access Restricted</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            You are currently logged in as <strong>{user.name}</strong> ({user.role}). This page requires <strong>{portalName || allowedRole}</strong> authorization.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => {
                login({ role: allowedRole });
              }}
              className="btn btn-primary btn-sm"
            >
              Switch to {portalName || allowedRole}
            </button>
            <a href="/login" className="btn btn-secondary btn-sm">
              Return to Login Portal
            </a>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
