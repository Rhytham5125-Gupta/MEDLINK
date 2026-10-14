import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Activity, 
  CalendarPlus, 
  Stethoscope, 
  User, 
  Pill, 
  FlaskConical, 
  Building, 
  Globe, 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  KeyRound, 
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PORTAL_ROLES = [
  {
    role: 'reception',
    name: 'Reception Desk',
    subtitle: 'UHID Issuance & OPD Allotment',
    path: '/reception',
    icon: CalendarPlus,
    color: '#0284c7',
    badge: 'Front Desk',
    defaultEmail: 'reception.aiims@medilink.in',
    desc: 'Register new citizens, generate 14-digit UHIDs, and manage doctor OPD tokens.'
  },
  {
    role: 'doctor',
    name: 'Doctor Portal (EMR)',
    subtitle: 'Tablet Stylus Rx & Lab Orders',
    path: '/doctor',
    icon: Stethoscope,
    color: '#0d9488',
    badge: 'Physician / Consultant',
    defaultEmail: 'dr.rajesh@aiims.edu',
    desc: 'Call patients, write digital stylus prescriptions on tablet, and review past medical records.'
  },
  {
    role: 'patient',
    name: 'Patient Health Locker',
    subtitle: 'ABHA Card & Medical History',
    path: '/patient',
    icon: User,
    color: '#10b981',
    badge: 'Citizen Access',
    defaultUhid: '91-4521-8890-1234',
    desc: 'View personal ABHA Health Card, past prescriptions, lab reports, and live queue status.'
  },
  {
    role: 'pharmacy',
    name: 'Medical Store (Pharmacy)',
    subtitle: 'Paperless Drug Dispensation',
    path: '/pharmacy',
    icon: Pill,
    color: '#f59e0b',
    badge: 'Hospital Pharmacist',
    defaultEmail: 'pharmacy.aiims@medilink.in',
    desc: 'Lookup doctor prescriptions by UHID, verify batches, and dispense medicines digitally.'
  },
  {
    role: 'laboratory',
    name: 'Diagnostic Laboratory',
    subtitle: 'UHID Requisitions & Report Sync',
    path: '/laboratory',
    icon: FlaskConical,
    color: '#8b5cf6',
    badge: 'Pathology & Imaging',
    defaultEmail: 'lab.aiims@medilink.in',
    desc: 'Fetch prescribed tests by patient UHID, enter parameters, and publish verified reports.'
  },
  {
    role: 'hospital_admin',
    name: 'Hospital Administration',
    subtitle: 'Facility Metrics & Staff Roster',
    path: '/hospital-admin',
    icon: Building,
    color: '#6366f1',
    badge: 'Medical Superintendent',
    defaultEmail: 'admin.aiims@medilink.in',
    desc: 'Monitor daily OPD footfall, doctor chamber allocations, bed occupancy, and facility KPIs.'
  },
  {
    role: 'super_admin',
    name: 'Company Super Admin',
    subtitle: 'All-India Central Command',
    path: '/super-admin',
    icon: Globe,
    color: '#0891b2',
    badge: 'MediLink Central HQ',
    defaultEmail: 'superadmin@medilink.in',
    desc: 'Onboard nationwide hospitals, search master national patient registry, and track disease trends.'
  }
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('portal') || 'doctor';
  
  const [selectedRole, setSelectedRole] = useState(
    PORTAL_ROLES.find(p => p.role === requestedRole) ? requestedRole : 'doctor'
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const [uhid, setUhid] = useState('91-4521-8890-1234');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const currentPortal = PORTAL_ROLES.find(p => p.role === selectedRole);

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    try {
      setIsLoading(true);
      await login({
        role: selectedRole,
        email: email || currentPortal.defaultEmail,
        password,
        uhid: selectedRole === 'patient' ? (uhid || currentPortal.defaultUhid) : undefined
      });
      navigate(currentPortal.path);
    } catch (err) {
      setErrorMsg(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInstantDemoLogin = (portal) => {
    setSelectedRole(portal.role);
    setIsLoading(true);
    login({
      role: portal.role,
      email: portal.defaultEmail,
      uhid: portal.defaultUhid
    })
      .then(() => {
        navigate(portal.path);
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setIsLoading(false);
      });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0fdfa 0%, #e0f2fe 50%, #f8fafc 100%)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Top Navbar */}
      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid var(--border)',
        padding: '0.85rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0891b2 0%, #0284c7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff'
          }}>
            <Activity size={22} strokeWidth={2.5} />
          </div>
          <div>
            <span style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.3rem',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #0891b2 0%, #0369a1 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              MediLink
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
              • All-India Centralized Healthcare Cloud
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600 }}>
          <ShieldCheck size={16} />
          <span>ABDM M3 Certified • DISHA Encrypted</span>
        </div>
      </header>

      {/* Main Login Workspace */}
      <div style={{
        flex: 1,
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '2.5rem 1.5rem',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.25rem', letterSpacing: '-0.03em', color: '#0f172a' }}>
            Sign In to Your Healthcare Web Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '650px', margin: '0.4rem auto 0 auto' }}>
            Choose your portal below. Each healthcare role operates on its own dedicated independent web page with full role-based access.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2rem',
          alignItems: 'start'
        }}>
          {/* LEFT COLUMN: Role Selector Grid */}
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
              Select Healthcare Portal to Access:
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {PORTAL_ROLES.map((portal) => {
                const Icon = portal.icon;
                const isSelected = selectedRole === portal.role;

                return (
                  <div
                    key={portal.role}
                    onClick={() => setSelectedRole(portal.role)}
                    style={{
                      background: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.7)',
                      border: isSelected ? `2px solid ${portal.color}` : '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      boxShadow: isSelected ? '0 4px 12px rgba(0,0,0,0.08)' : 'none',
                      transform: isSelected ? 'scale(1.01)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '8px',
                        background: isSelected ? portal.color : 'var(--bg-subtle)',
                        color: isSelected ? '#ffffff' : portal.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                          {portal.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {portal.subtitle}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInstantDemoLogin(portal);
                        }}
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.3rem 0.65rem',
                          borderRadius: '6px',
                          background: isSelected ? portal.color : 'var(--bg-subtle)',
                          color: isSelected ? '#ffffff' : 'var(--text-main)',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                        title="Direct 1-Click login as this role"
                      >
                        1-Click Enter ➔
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Dedicated Sign-In Card for Selected Role */}
          <div className="card" style={{ padding: '2rem', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: currentPortal.color,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <currentPortal.icon size={24} />
              </div>
              <div>
                <span className="badge" style={{ background: 'var(--bg-subtle)', color: currentPortal.color, marginBottom: '0.2rem' }}>
                  {currentPortal.badge}
                </span>
                <h2 style={{ fontSize: '1.35rem', margin: 0 }}>
                  {currentPortal.name} Sign In
                </h2>
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.4 }}>
              {currentPortal.desc}
            </p>

            {errorMsg && (
              <div style={{
                marginBottom: '1rem',
                padding: '0.65rem 0.85rem',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                color: '#b91c1c',
                fontSize: '0.82rem'
              }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLoginSubmit}>
              {selectedRole === 'patient' ? (
                /* Patient 14-Digit UHID Input */
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    14-Digit Unique Health ID (UHID) or ABHA *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 91-4521-8890-1234"
                    value={uhid}
                    onChange={(e) => setUhid(e.target.value)}
                    style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem', borderColor: currentPortal.color }}
                  />
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Demo UHIDs: <strong>91-4521-8890-1234</strong> (Rahul) or <strong>91-7890-3412-5678</strong> (Priya)
                  </div>
                </div>
              ) : (
                /* Staff Email Input */
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Official Hospital Email / Username *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder={currentPortal.defaultEmail}
                    value={email || currentPortal.defaultEmail}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              )}

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  Password / Authorization PIN *
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  fontSize: '1rem',
                  background: currentPortal.color,
                  borderColor: currentPortal.color
                }}
              >
                {isLoading ? 'Authenticating...' : `Enter ${currentPortal.name}`}
                <ArrowRight size={18} />
              </button>

              {/* Instant Quick Login Shortcut */}
              <div style={{
                marginTop: '1.25rem',
                padding: '0.75rem',
                background: 'var(--bg-subtle)',
                borderRadius: '8px',
                textAlign: 'center',
                border: '1px dashed var(--border)'
              }}>
                <button
                  type="button"
                  onClick={() => handleInstantDemoLogin(currentPortal)}
                  style={{
                    color: currentPortal.color,
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  ⚡ Fast Access: 1-Click Login as {currentPortal.name}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
