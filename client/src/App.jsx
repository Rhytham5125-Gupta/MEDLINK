import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Independent Web Pages
import LoginPage from './pages/LoginPage';
import ReceptionPortal from './portals/ReceptionPortal';
import DoctorPortal from './portals/DoctorPortal';
import PatientPortal from './portals/PatientPortal';
import PharmacyPortal from './portals/PharmacyPortal';
import LaboratoryPortal from './portals/LaboratoryPortal';
import NursePortal from './portals/NursePortal';
import HospitalAdminPortal from './portals/HospitalAdminPortal';
import CompanyAdminPortal from './portals/CompanyAdminPortal';

import { apiSuperAdmin } from './utils/api';

function MainLayout({ children }) {
  const [hospitals, setHospitals] = useState([]);
  const { activeHospital } = useAuth();
  const location = useLocation();

  useEffect(() => {
    apiSuperAdmin.getHospitals()
      .then(setHospitals)
      .catch(console.warn);
  }, []);

  const isLoginPage = location.pathname === '/login';

  return (
    <div className="app-container">
      {!isLoginPage && <Navbar hospitals={hospitals} />}
      <main style={{ flex: 1, paddingBottom: '2.5rem' }}>
        {children}
      </main>
      {!isLoginPage && (
        <footer style={{
          background: '#ffffff',
          borderTop: '1px solid var(--border)',
          padding: '1.25rem 1.5rem',
          fontSize: '0.82rem',
          color: 'var(--text-muted)'
        }}>
          <div style={{
            maxWidth: '1440px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}>
            <div>
              <strong>MediLink Healthcare Cloud</strong> — Centralized Paperless Hospital System across India
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <span>ABDM-M3 Certified</span>
              <span>•</span>
              <span>DISHA / HIPAA Health Data Compliant</span>
              <span>•</span>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>100% Paperless Hospital Platform</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            {/* Default Route redirects to Login */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            {/* Dedicated Login Gateway */}
            <Route path="/login" element={<LoginPage />} />

            {/* 1. Dedicated Reception Portal Web Page */}
            <Route 
              path="/reception" 
              element={
                <ProtectedRoute allowedRole="reception" portalName="Reception Desk">
                  <ReceptionPortal />
                </ProtectedRoute>
              } 
            />

            {/* 2. Dedicated Doctor Portal Web Page (Tablet Stylus Enabled) */}
            <Route 
              path="/doctor" 
              element={
                <ProtectedRoute allowedRole="doctor" portalName="Doctor OPD & EMR">
                  <DoctorPortal />
                </ProtectedRoute>
              } 
            />

            {/* 3. Dedicated Patient Health Locker Web Page */}
            <Route 
              path="/patient" 
              element={
                <ProtectedRoute allowedRole="patient" portalName="Patient Health Locker">
                  <PatientPortal />
                </ProtectedRoute>
              } 
            />

            {/* 4. Dedicated Medical Store / Pharmacy Web Page */}
            <Route 
              path="/pharmacy" 
              element={
                <ProtectedRoute allowedRole="pharmacy" portalName="Medical Store (Pharmacy)">
                  <PharmacyPortal />
                </ProtectedRoute>
              } 
            />

            {/* 5. Dedicated Laboratory Portal Web Page */}
            <Route 
              path="/laboratory" 
              element={
                <ProtectedRoute allowedRole="laboratory" portalName="Diagnostic Laboratory">
                  <LaboratoryPortal />
                </ProtectedRoute>
              } 
            />

            {/* 6. Dedicated Nurse / Assistant Treatment & Billing Portal */}
            <Route
              path="/nurse"
              element={
                <ProtectedRoute allowedRole="nurse" portalName="Nurse & Assistant Billing">
                  <NursePortal />
                </ProtectedRoute>
              }
            />

            {/* 7. Dedicated Hospital Admin Web Page */}
            <Route 
              path="/hospital-admin" 
              element={
                <ProtectedRoute allowedRole="hospital_admin" portalName="Hospital Administration">
                  <HospitalAdminPortal />
                </ProtectedRoute>
              } 
            />

            {/* 7. Dedicated Company Super Admin Web Page */}
            <Route 
              path="/super-admin" 
              element={
                <ProtectedRoute allowedRole="super_admin" portalName="Company Super Admin">
                  <CompanyAdminPortal />
                </ProtectedRoute>
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}
