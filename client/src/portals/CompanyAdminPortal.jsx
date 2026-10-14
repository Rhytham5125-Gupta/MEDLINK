import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Building2, 
  Users, 
  Activity, 
  ShieldCheck, 
  Search, 
  Plus, 
  TrendingUp, 
  FileText,
  MapPin,
  CheckCircle,
  Database
} from 'lucide-react';
import { apiSuperAdmin } from '../utils/api';
import HealthCardModal from '../components/HealthCardModal';

export default function CompanyAdminPortal() {
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics', 'hospitals', 'registry', 'onboard'

  // Analytics State
  const [analytics, setAnalytics] = useState(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  // Hospitals Network State
  const [hospitals, setHospitals] = useState([]);
  const [isLoadingHospitals, setIsLoadingHospitals] = useState(false);

  // National Registry State
  const [registryQuery, setRegistryQuery] = useState('');
  const [registryPatients, setRegistryPatients] = useState([]);
  const [isLoadingRegistry, setIsLoadingRegistry] = useState(false);

  // Onboard Hospital Form
  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    code: '',
    category: 'Multispeciality Hospital',
    state: 'Maharashtra',
    city: 'Mumbai',
    address: '',
    contact_phone: '+91 22 2417 7000',
    contact_email: 'info@hospital.in',
    total_beds: 400
  });
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [onboardSuccess, setOnboardSuccess] = useState(null);

  // Health Card Modal
  const [selectedPatientCard, setSelectedPatientCard] = useState(null);

  useEffect(() => {
    loadAnalytics();
    loadHospitals();
    loadRegistry();
  }, []);

  const loadAnalytics = async () => {
    try {
      setIsLoadingAnalytics(true);
      const data = await apiSuperAdmin.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load super admin analytics:', err);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const loadHospitals = async () => {
    try {
      setIsLoadingHospitals(true);
      const data = await apiSuperAdmin.getHospitals();
      setHospitals(data);
    } catch (err) {
      console.error('Failed to load hospitals:', err);
    } finally {
      setIsLoadingHospitals(false);
    }
  };

  const loadRegistry = async (q = '') => {
    try {
      setIsLoadingRegistry(true);
      const data = await apiSuperAdmin.getRegistry({ q });
      setRegistryPatients(data);
    } catch (err) {
      console.error('Failed to load national registry:', err);
    } finally {
      setIsLoadingRegistry(false);
    }
  };

  const handleSearchRegistry = (e) => {
    e.preventDefault();
    loadRegistry(registryQuery);
  };

  const handleOnboardHospital = async (e) => {
    e.preventDefault();
    try {
      setIsOnboarding(true);
      const res = await apiSuperAdmin.onboardHospital(hospitalForm);
      setOnboardSuccess(res);
      loadHospitals();
      loadAnalytics();
      setTimeout(() => {
        setOnboardSuccess(null);
        setActiveTab('hospitals');
      }, 1500);
    } catch (err) {
      alert('Onboarding failed: ' + err.message);
    } finally {
      setIsOnboarding(false);
    }
  };

  return (
    <div className="portal-wrapper">
      {/* Top Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: 'var(--primary)', fontSize: '1.75rem' }}>🌐</span>
            <h1 style={{ fontSize: '1.75rem', margin: 0 }}>
              MediLink Company HQ & Super Admin Portal
            </h1>
            <span className="badge badge-primary">National Hub</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Pan-India Central Patient Registry • Multi-Hospital SaaS Governance • Public Health Analytics • ABDM Compliance
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-subtle)',
          padding: '0.3rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)'
        }}>
          <button
            onClick={() => setActiveTab('analytics')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'analytics' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'analytics' ? '#ffffff' : 'transparent',
              color: activeTab === 'analytics' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'analytics' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            National Analytics
          </button>
          <button
            onClick={() => setActiveTab('hospitals')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'hospitals' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'hospitals' ? '#ffffff' : 'transparent',
              color: activeTab === 'hospitals' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'hospitals' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Hospitals Network ({hospitals.length})
          </button>
          <button
            onClick={() => setActiveTab('registry')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'registry' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'registry' ? '#ffffff' : 'transparent',
              color: activeTab === 'registry' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'registry' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Central Patient Registry ({registryPatients.length})
          </button>
          <button
            onClick={() => setActiveTab('onboard')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'onboard' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'onboard' ? '#ffffff' : 'transparent',
              color: activeTab === 'onboard' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'onboard' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            + Onboard Hospital
          </button>
        </div>
      </div>

      {/* TAB 1: NATIONWIDE ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Top Big KPI Cards */}
          <div className="grid-4">
            <div className="card" style={{ borderTop: '4px solid #0891b2' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                All-India Unique Patients
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0891b2', margin: '0.25rem 0' }}>
                {analytics.summary.total_patients}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                14-digit UHIDs issued & active
              </div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #0284c7' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Partner Hospitals & Clinics
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0284c7', margin: '0.25rem 0' }}>
                {analytics.summary.total_hospitals}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Across 5 Indian States
              </div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #10b981' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Digital Prescriptions Issued
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981', margin: '0.25rem 0' }}>
                {analytics.summary.total_prescriptions}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                100% paperless consultations
              </div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #8b5cf6' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Cloud Lab Tests Uploaded
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#8b5cf6', margin: '0.25rem 0' }}>
                {analytics.summary.total_lab_orders}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Automated parameter reports
              </div>
            </div>
          </div>

          {/* Disease Surveillance & State Distribution Grid */}
          <div className="grid-2">
            {/* Top Diagnoses Surveillance */}
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={18} color="var(--primary)" />
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Public Health Disease Surveillance</h3>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {analytics.top_diagnoses && analytics.top_diagnoses.map((diag, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <strong style={{ fontSize: '0.9rem' }}>{diag.diagnosis}</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>National Registry Incidence</div>
                    </div>
                    <span className="badge badge-primary">{diag.count} Cases</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hospitals by State */}
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={18} color="var(--primary)" />
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Network Reach Across States</h3>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {analytics.hospitals_by_state && analytics.hospitals_by_state.map((st, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <strong style={{ fontSize: '0.9rem' }}>{st.state}</strong>
                    </div>
                    <span className="badge badge-success">{st.count} Onboarded Facilities</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* National ABDM Compliance Audit Trail */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={18} color="var(--success)" />
                <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Central Compliance & Access Audit Trail (ABDM M3)</h3>
              </div>
              <span className="badge badge-success">Encrypted & Audited</span>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Actor Role</th>
                    <th>Patient UHID</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.audit_logs && analytics.audit_logs.map(log => (
                    <tr key={log.id}>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className="badge badge-subtle">{log.action}</span>
                      </td>
                      <td><strong>{log.actor_role}</strong></td>
                      <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{log.uhid || '-'}</td>
                      <td style={{ fontSize: '0.82rem' }}>{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HOSPITALS NETWORK */}
      {activeTab === 'hospitals' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>Onboarded Healthcare Facilities Across India</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Apex institutions, multispeciality hospitals, and diagnostic chains linked on MediLink
              </p>
            </div>
            <button onClick={() => setActiveTab('onboard')} className="btn btn-primary btn-sm">
              <Plus size={14} /> Onboard New Hospital
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Hospital Name & Code</th>
                  <th>Category</th>
                  <th>City / State</th>
                  <th>ABDM Facility ID</th>
                  <th>Doctors</th>
                  <th>Total Beds</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {hospitals.map(h => (
                  <tr key={h.id}>
                    <td>
                      <strong>{h.name}</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{h.address}</div>
                    </td>
                    <td>{h.category}</td>
                    <td>{h.city}, {h.state}</td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--primary)' }}>
                      {h.abdm_facility_id}
                    </td>
                    <td>{h.doctor_count || 2} Doctors</td>
                    <td><strong>{h.total_beds || 150} Beds</strong></td>
                    <td>
                      <span className="badge badge-success">
                        <CheckCircle size={11} /> Active Partner
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CENTRAL MASTER PATIENT REGISTRY (ALL-INDIA) */}
      {activeTab === 'registry' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Database size={18} color="var(--primary)" />
                Central National Patient Registry (All-India)
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Master national directory of patients with 14-digit UHIDs, longitudinal records, and primary hospitals
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchRegistry} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <input
              type="text"
              placeholder="Search nationwide by UHID (e.g. 91-4521-8890-1234), Phone, Name, or ABHA address..."
              value={registryQuery}
              onChange={(e) => setRegistryQuery(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" disabled={isLoadingRegistry} className="btn btn-primary">
              <Search size={16} />
              {isLoadingRegistry ? 'Searching...' : 'Search National Registry'}
            </button>
          </form>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>14-Digit UHID</th>
                  <th>Patient Name & ABHA</th>
                  <th>Age / Gender</th>
                  <th>Phone Number</th>
                  <th>City / State</th>
                  <th>Primary Hospital</th>
                  <th>Allergies</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {registryPatients.map(p => (
                  <tr key={p.uhid}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary)' }}>
                      {p.uhid}
                    </td>
                    <td>
                      <strong>{p.full_name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.abha_address}</div>
                    </td>
                    <td>{p.age || 30} yrs / {p.gender}</td>
                    <td>{p.phone}</td>
                    <td>{p.city}, {p.state}</td>
                    <td>{p.primary_hospital_name || 'AIIMS New Delhi'}</td>
                    <td>
                      {p.allergies && p.allergies !== 'None' ? (
                        <span className="badge badge-warning">{p.allergies}</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>None</span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedPatientCard(p)}
                        className="btn btn-secondary btn-sm"
                      >
                        View Health Card
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: ONBOARD HOSPITAL */}
      {activeTab === 'onboard' && (
        <div style={{ maxWidth: '750px', margin: '0 auto' }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>Onboard New Hospital into MediLink Network</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Register a healthcare facility across India and assign an ABDM Facility ID
                </p>
              </div>
            </div>

            <form onSubmit={handleOnboardHospital}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Hospital / Institution Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Medanta The Medicity"
                    value={hospitalForm.name}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Hospital Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MEDANTA-GUR"
                    value={hospitalForm.code}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, code: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Category
                  </label>
                  <select
                    value={hospitalForm.category}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, category: e.target.value })}
                  >
                    <option value="Multispeciality Hospital">Multispeciality Hospital</option>
                    <option value="Super Speciality Hospital">Super Speciality Hospital</option>
                    <option value="Government Apex Hospital">Government Apex Hospital</option>
                    <option value="Diagnostic Center">Diagnostic & Pathology Chain</option>
                    <option value="Primary Healthcare Clinic">Primary Healthcare Clinic</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Haryana"
                    value={hospitalForm.state}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, state: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Gurugram"
                    value={hospitalForm.city}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Total Inpatient Bed Capacity
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={hospitalForm.total_beds}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, total_beds: parseInt(e.target.value) || 100 })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={hospitalForm.contact_phone}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, contact_phone: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('hospitals')}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isOnboarding}
                  className="btn btn-primary"
                >
                  <Building2 size={16} />
                  {isOnboarding ? 'Onboarding...' : 'Onboard Facility to MediLink'}
                </button>
              </div>

              {onboardSuccess && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#ecfdf5', color: '#065f46', borderRadius: '6px', textAlign: 'center', fontWeight: 600 }}>
                  ✓ Facility successfully onboarded with ABDM ID {onboardSuccess.abdm_facility_id}!
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Health Card Modal */}
      {selectedPatientCard && (
        <HealthCardModal
          patient={selectedPatientCard}
          onClose={() => setSelectedPatientCard(null)}
        />
      )}
    </div>
  );
}
