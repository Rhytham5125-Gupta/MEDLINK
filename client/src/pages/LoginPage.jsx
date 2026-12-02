import React, { useState, useEffect } from 'react';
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
  HeartHandshake,
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Mail,
  KeyRound, 
  ChevronRight,
  HelpCircle,
  X,
  CheckCircle2,
  AlertCircle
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
    sampleEmail: 'reception.aiims@medilink.in',
    desc: 'Register citizens, assign 14-digit UHIDs, and allot doctor OPD tokens.'
  },
  {
    role: 'doctor',
    name: 'Doctor Portal (EMR)',
    subtitle: 'Tablet Stylus Rx & Lab Orders',
    path: '/doctor',
    icon: Stethoscope,
    color: '#0d9488',
    badge: 'Physician / Consultant',
    sampleEmail: 'dr.rajesh@aiims.edu',
    desc: 'Call OPD patients, write digital stylus prescriptions, and review longitudinal health records.'
  },
  {
    role: 'patient',
    name: 'Patient Health Locker',
    subtitle: 'ABHA Card & Medical History',
    path: '/patient',
    icon: User,
    color: '#10b981',
    badge: 'Citizen Access',
    sampleUhid: '91-4521-8890-1234',
    desc: 'Access your official ABHA Health Card, prescriptions, lab reports, and live queue status.'
  },
  {
    role: 'pharmacy',
    name: 'Medical Store (Pharmacy)',
    subtitle: 'Paperless Drug Dispensation',
    path: '/pharmacy',
    icon: Pill,
    color: '#f59e0b',
    badge: 'Hospital Pharmacist',
    sampleEmail: 'pharmacy.aiims@medilink.in',
    desc: 'Lookup doctor prescriptions by UHID, verify medicine batches, and dispense digitally.'
  },
  {
    role: 'laboratory',
    name: 'Diagnostic Laboratory',
    subtitle: 'UHID Requisitions & Report Sync',
    path: '/laboratory',
    icon: FlaskConical,
    color: '#8b5cf6',
    badge: 'Pathology & Imaging',
    sampleEmail: 'lab.aiims@medilink.in',
    desc: 'Fetch prescribed lab orders by patient UHID, enter test values, and publish verified reports.'
  },
  {
    role: 'nurse',
    name: 'Nurse / Assistant Desk',
    subtitle: 'Treatments Done & Instant Billing',
    path: '/nurse',
    icon: HeartHandshake,
    color: '#e11d48',
    badge: 'Nursing & Ward Billing',
    sampleEmail: 'nurse.aiims@medilink.in',
    desc: 'Push treatments performed and generate itemized bills directly so patients pay via UPI/Card without waiting.'
  },
  {
    role: 'hospital_admin',
    name: 'Hospital Administration',
    subtitle: 'Facility Metrics & Staff Roster',
    path: '/hospital-admin',
    icon: Building,
    color: '#6366f1',
    badge: 'Medical Superintendent',
    sampleEmail: 'admin.aiims@medilink.in',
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
    sampleEmail: 'superadmin@medilink.in',
    desc: 'Onboard nationwide hospitals, search master national patient registry, and manage healthcare policy.'
  }
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('portal') || 'doctor';
  
  const [selectedRole, setSelectedRole] = useState(
    PORTAL_ROLES.find(p => p.role === requestedRole) ? requestedRole : 'doctor'
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [uhid, setUhid] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googleNameInput, setGoogleNameInput] = useState('');
  const [showCredentialsHelp, setShowCredentialsHelp] = useState(false);

  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const currentPortal = PORTAL_ROLES.find(p => p.role === selectedRole);

  // Initialize official Google Identity Services if client ID is configured in environment
  useEffect(() => {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (googleClientId && !window.google) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.google?.accounts?.id) {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: handleGoogleCredentialResponse
          });
        }
      };
      document.body.appendChild(script);
    }
  }, []);

  const handleGoogleCredentialResponse = async (response) => {
    if (!response || !response.credential) return;
    try {
      setIsGoogleLoading(true);
      setErrorMsg('');
      await loginWithGoogle({
        credential: response.credential,
        role: selectedRole
      });
      navigate(currentPortal.path);
    } catch (err) {
      setErrorMsg(err.message || 'Google sign-in failed');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleStandardLogin = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    
    if (selectedRole === 'patient' && !uhid.trim()) {
      setErrorMsg('Please enter your 14-digit UHID or registered email');
      return;
    }
    if (selectedRole !== 'patient' && (!email.trim() || !password.trim())) {
      setErrorMsg('Please enter your registered hospital email and password');
      return;
    }

    try {
      setIsLoading(true);
      await login({
        role: selectedRole,
        email: email.trim(),
        password: password.trim(),
        uhid: selectedRole === 'patient' ? uhid.trim() : undefined
      });
      navigate(currentPortal.path);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid credentials. Please verify your details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleButtonClick = () => {
    setErrorMsg('');
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    // If official Google Client ID is configured and GIS is available
    if (googleClientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.prompt();
        return;
      } catch (e) {
        console.warn('Google One-Tap prompt fallback:', e);
      }
    }

    // Interactive Google OAuth Sign-in Dialog (Standard production fallback & demo mode)
    setShowGoogleModal(true);
  };

  const handleConfirmGoogleSignIn = async (e) => {
    if (e) e.preventDefault();
    if (!googleEmailInput.trim()) return;

    try {
      setIsGoogleLoading(true);
      setErrorMsg('');
      setShowGoogleModal(false);

      await loginWithGoogle({
        email: googleEmailInput.trim(),
        name: googleNameInput.trim() || googleEmailInput.split('@')[0],
        role: selectedRole
      });
      navigate(currentPortal.path);
    } catch (err) {
      setErrorMsg(err.message || 'Google authentication failed');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const fillSampleCredentials = (cred) => {
    setSelectedRole(cred.role);
    setErrorMsg('');
    if (cred.role === 'patient') {
      setUhid(cred.sampleUhid || '91-4521-8890-1234');
      setEmail('');
      setPassword('');
    } else {
      setEmail(cred.sampleEmail || '');
      setPassword('password123');
      setUhid('');
    }
    setShowCredentialsHelp(false);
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
            color: '#ffffff',
            boxShadow: '0 4px 10px rgba(8, 145, 178, 0.25)'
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
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem', fontWeight: 500 }}>
              • All-India Centralized Healthcare Cloud
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600 }}>
            <ShieldCheck size={16} />
            <span>ABDM M3 Certified • DISHA Compliant</span>
          </div>
          <button
            type="button"
            onClick={() => setShowCredentialsHelp(!showCredentialsHelp)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              padding: '0.35rem 0.75rem',
              borderRadius: '6px',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <HelpCircle size={14} />
            <span>Demo Accounts</span>
          </button>
        </div>
      </header>

      {/* Main Login Workspace */}
      <div style={{
        flex: 1,
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem 1.5rem',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.2rem', letterSpacing: '-0.03em', color: '#0f172a', fontWeight: 800, marginBottom: '0.35rem' }}>
            Unified Healthcare Cloud Sign In
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', maxWidth: '640px', margin: '0 auto' }}>
            Select your assigned healthcare department or patient portal below to proceed with authorized access.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.05fr 1fr',
          gap: '2rem',
          alignItems: 'start'
        }}>
          {/* LEFT COLUMN: Role Selector Grid */}
          <div>
            <div style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: '0.75rem',
              letterSpacing: '0.06em',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>1. Choose Department / Portal:</span>
              <span style={{ fontSize: '0.72rem', color: currentPortal.color, fontWeight: 700 }}>
                Selected: {currentPortal.name}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {PORTAL_ROLES.map((portal) => {
                const Icon = portal.icon;
                const isSelected = selectedRole === portal.role;

                return (
                  <div
                    key={portal.role}
                    onClick={() => {
                      setSelectedRole(portal.role);
                      setErrorMsg('');
                    }}
                    style={{
                      background: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.75)',
                      border: isSelected ? `2px solid ${portal.color}` : '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.85rem 1.15rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all 0.18s ease',
                      boxShadow: isSelected ? '0 6px 16px rgba(0,0,0,0.06)' : 'none',
                      transform: isSelected ? 'translateX(4px)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: isSelected ? portal.color : 'var(--bg-subtle)',
                        color: isSelected ? '#ffffff' : portal.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease'
                      }}>
                        <Icon size={20} strokeWidth={2.2} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#0f172a' }}>
                          {portal.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {portal.subtitle}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        padding: '0.25rem 0.55rem',
                        borderRadius: '4px',
                        background: isSelected ? `${portal.color}15` : 'transparent',
                        color: isSelected ? portal.color : 'var(--text-muted)'
                      }}>
                        {isSelected ? 'Active' : 'Select'}
                      </span>
                      <ChevronRight size={16} color={isSelected ? portal.color : '#cbd5e1'} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Dedicated Sign-In Card for Selected Role */}
          <div className="card" style={{
            padding: '2.25rem',
            background: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)',
            border: '1px solid var(--border)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: currentPortal.color,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 12px ${currentPortal.color}40`
              }}>
                <currentPortal.icon size={24} />
              </div>
              <div>
                <span className="badge" style={{
                  background: `${currentPortal.color}15`,
                  color: currentPortal.color,
                  marginBottom: '0.2rem',
                  fontWeight: 700,
                  fontSize: '0.7rem'
                }}>
                  {currentPortal.badge}
                </span>
                <h2 style={{ fontSize: '1.35rem', margin: 0, fontWeight: 700, color: '#0f172a' }}>
                  {currentPortal.name} Sign In
                </h2>
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.45 }}>
              {currentPortal.desc}
            </p>

            {errorMsg && (
              <div style={{
                marginBottom: '1.25rem',
                padding: '0.75rem 1rem',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                color: '#b91c1c',
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Standard Login Form */}
            <form onSubmit={handleStandardLogin}>
              {selectedRole === 'patient' ? (
                /* Patient 14-Digit UHID Input */
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem', color: '#334155' }}>
                    14-Digit UHID, ABHA Address, or Email *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 91-4521-8890-1234 or rahul.sharma@abdm"
                      value={uhid}
                      onChange={(e) => setUhid(e.target.value)}
                      style={{
                        paddingLeft: '2.5rem',
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        borderColor: uhid ? currentPortal.color : 'var(--border)'
                      }}
                    />
                    <User size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  </div>
                </div>
              ) : (
                /* Staff Email Input */
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem', color: '#334155' }}>
                    Hospital Email / Staff Username *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="email"
                      required
                      placeholder={currentPortal.sampleEmail || "doctor@hospital.in"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{
                        paddingLeft: '2.5rem',
                        fontWeight: 500,
                        fontSize: '0.95rem'
                      }}
                    />
                    <Mail size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  </div>
                </div>
              )}

              {selectedRole !== 'patient' && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem', color: '#334155' }}>
                    Security Password / PIN *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="password"
                      required
                      placeholder="Enter your security password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{
                        paddingLeft: '2.5rem',
                        fontSize: '0.95rem'
                      }}
                    />
                    <Lock size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  fontSize: '0.98rem',
                  fontWeight: 700,
                  background: currentPortal.color,
                  borderColor: currentPortal.color,
                  boxShadow: `0 4px 14px ${currentPortal.color}35`,
                  cursor: (isLoading || isGoogleLoading) ? 'not-allowed' : 'pointer'
                }}
              >
                {isLoading ? 'Verifying Credentials...' : `Sign In to ${currentPortal.name}`}
                <ArrowRight size={18} />
              </button>
            </form>

            {/* Modern Divider */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              margin: '1.5rem 0',
              color: '#94a3b8',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}>
              <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
              <span style={{ padding: '0 0.85rem' }}>Or Continue With</span>
              <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
            </div>

            {/* Official Google Sign-In Button */}
            <button
              type="button"
              disabled={isLoading || isGoogleLoading}
              onClick={handleGoogleButtonClick}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                color: '#1e293b',
                fontSize: '0.92rem',
                fontWeight: 600,
                cursor: (isLoading || isGoogleLoading) ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f8fafc';
                e.currentTarget.style.borderColor = '#94a3b8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
            >
              {/* Google Multicolored SVG Logo */}
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>{isGoogleLoading ? 'Connecting to Google...' : 'Sign in with Google'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Google Sign-In Dialog */}
      {showGoogleModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            maxWidth: '440px',
            width: '100%',
            padding: '2rem',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid #e2e8f0',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowGoogleModal(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.75rem'
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 0.35rem 0' }}>
                Sign in with Google
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
                to continue to MediLink ({currentPortal.name})
              </p>
            </div>

            <form onSubmit={handleConfirmGoogleSignIn}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                  Google Account Email:
                </label>
                <input
                  type="email"
                  required
                  placeholder="yourname@gmail.com"
                  value={googleEmailInput}
                  onChange={(e) => setGoogleEmailInput(e.target.value)}
                  autoFocus
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                  Display Name (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Ramesh Kumar or Citizen User"
                  value={googleNameInput}
                  onChange={(e) => setGoogleNameInput(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setShowGoogleModal(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#475569',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#1a73e8',
                    color: '#ffffff',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Demo Credentials Reference Modal */}
      {showCredentialsHelp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            maxWidth: '560px',
            width: '100%',
            padding: '2rem',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid #e2e8f0',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowCredentialsHelp(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
              Standard Reference Accounts
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Click any role to populate the login form for testing. Password for all staff accounts is <code>password123</code>.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {PORTAL_ROLES.map((portal) => (
                <div
                  key={portal.role}
                  onClick={() => fillSampleCredentials(portal)}
                  style={{
                    padding: '0.65rem 0.85rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    background: selectedRole === portal.role ? '#f0fdf4' : '#ffffff'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
                      {portal.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>
                      {portal.role === 'patient' ? portal.sampleUhid : portal.sampleEmail}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, color: portal.color }}>
                    Use This ➔
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
