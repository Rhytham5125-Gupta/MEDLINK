import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Activity, ShieldCheck, PhoneCall, Building2, LogOut, User, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ hospitals = [] }) {
  const { user, logout, activeHospital, setHospital } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'doctor': return { label: 'Doctor OPD', bg: '#0d9488' };
      case 'reception': return { label: 'Receptionist', bg: '#0284c7' };
      case 'patient': return { label: 'Patient (ABHA)', bg: '#10b981' };
      case 'pharmacy': return { label: 'Medical Store', bg: '#f59e0b' };
      case 'laboratory': return { label: 'Lab Pathologist', bg: '#8b5cf6' };
      case 'nurse': return { label: 'Nurse / Assistant', bg: '#e11d48' };
      case 'hospital_admin': return { label: 'Hospital Admin', bg: '#6366f1' };
      case 'super_admin': return { label: 'Company Super Admin', bg: '#0891b2' };
      default: return { label: 'Staff', bg: '#64748b' };
    }
  };

  const badge = user ? getRoleBadge(user.role) : null;

  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
    }}>
      <div style={{
        maxWidth: '1440px',
        margin: '0 auto',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        {/* Brand & Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div 
            onClick={() => navigate('/login')}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #0891b2 0%, #0284c7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 10px rgba(8, 145, 178, 0.3)',
              cursor: 'pointer'
            }}
          >
            <Activity size={22} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span 
                onClick={() => navigate('/login')}
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.35rem',
                  fontWeight: '800',
                  letterSpacing: '-0.03em',
                  background: 'linear-gradient(135deg, #0891b2 0%, #0369a1 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  cursor: 'pointer'
                }}
              >
                MediLink
              </span>
              <span className="badge badge-primary" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>
                All-India Cloud
              </span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, fontWeight: 500 }}>
              Centralized Paperless Hospital System
            </p>
          </div>
        </div>

        {/* Center: Hospital Switcher & ABDM Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {hospitals.length > 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'var(--bg-subtle)',
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)'
            }}>
              <Building2 size={16} color="var(--primary)" />
              <select
                value={activeHospital}
                onChange={(e) => setHospital(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  color: 'var(--text-main)',
                  padding: '0.1rem 0.4rem',
                  cursor: 'pointer',
                  width: 'auto'
                }}
              >
                {hospitals.map(h => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'var(--success)',
            background: 'var(--success-bg)',
            padding: '0.35rem 0.65rem',
            borderRadius: '9999px',
            border: '1px solid #a7f3d0'
          }}>
            <span className="pulse-dot"></span>
            ABDM M3
          </div>
        </div>

        {/* Right: Authenticated User Profile & Switch Portal / Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{user.name}</span>
                  {badge && (
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      background: badge.bg,
                      color: '#ffffff',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '4px',
                      textTransform: 'uppercase'
                    }}>
                      {badge.label}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {user.uhid ? `UHID: ${user.uhid}` : (user.email || user.specialization)}
                </div>
              </div>

              <button
                onClick={() => navigate('/login')}
                className="btn btn-secondary btn-sm"
                title="Switch Portal to another login"
              >
                Switch Portal
              </button>

              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                style={{ color: 'var(--danger)' }}
                title="Log Out"
              >
                <LogOut size={14} /> Log Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="btn btn-primary btn-sm"
            >
              Sign In to Portal
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
