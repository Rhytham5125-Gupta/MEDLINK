import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Users, 
  Activity, 
  FileText, 
  FlaskConical, 
  Pill, 
  UserPlus, 
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { apiHospitalAdmin } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function HospitalAdminPortal({ activeHospital: propHospital }) {
  const { activeHospital: authHospital } = useAuth();
  const activeHospital = propHospital || authHospital || 'hosp-1';

  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'staff', 'add_staff'
  const [statsData, setStatsData] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Add staff form
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'doctor',
    specialization: 'General Medicine',
    qualification: 'MBBS, MD',
    reg_number: '',
    opd_room: 'OPD-106'
  });
  const [isAdding, setIsAdding] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);

  useEffect(() => {
    loadHospitalData();
  }, [activeHospital]);

  const loadHospitalData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, staffRes] = await Promise.all([
        apiHospitalAdmin.getStats(activeHospital),
        apiHospitalAdmin.getStaff(activeHospital)
      ]);
      setStatsData(statsRes);
      setStaffList(staffRes);
    } catch (err) {
      console.error('Failed to load hospital admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      setIsAdding(true);
      await apiHospitalAdmin.addStaff({
        ...staffForm,
        hospital_id: activeHospital
      });
      setAddSuccess(true);
      loadHospitalData();
      setTimeout(() => {
        setAddSuccess(false);
        setActiveTab('staff');
      }, 1500);
    } catch (err) {
      alert('Failed to add staff: ' + err.message);
    } finally {
      setIsAdding(false);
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
          <h1 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{ color: 'var(--indigo)' }}>🏢</span>
            Hospital Administrator Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {statsData?.hospital?.name || 'Hospital Administration'} • OPD Traffic, Staff Roster, Bed Occupancy & Department KPIs
          </p>
        </div>

        {/* Tab Buttons */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-subtle)',
          padding: '0.3rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)'
        }}>
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'overview' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'overview' ? '#ffffff' : 'transparent',
              color: activeTab === 'overview' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'overview' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Hospital Overview
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'staff' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'staff' ? '#ffffff' : 'transparent',
              color: activeTab === 'staff' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'staff' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Staff & Doctors Roster ({staffList.length})
          </button>
          <button
            onClick={() => setActiveTab('add_staff')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'add_staff' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'add_staff' ? '#ffffff' : 'transparent',
              color: activeTab === 'add_staff' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'add_staff' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            + Onboard Staff
          </button>
        </div>
      </div>

      {/* TAB 1: OVERVIEW METRICS */}
      {activeTab === 'overview' && statsData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Key Stat Cards Grid */}
          <div className="grid-4">
            <div className="card" style={{ borderTop: '4px solid #0891b2' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Today's OPD Footfall
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0891b2', margin: '0.25rem 0' }}>
                {statsData.stats.today_appointments}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {statsData.stats.waiting_queue} currently waiting in OPD queue
              </div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #10b981' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Active Doctors on Duty
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981', margin: '0.25rem 0' }}>
                {statsData.stats.total_doctors}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Across Medicine, Cardio, Ortho, Peds
              </div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #8b5cf6' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Lab Tests Completed
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#8b5cf6', margin: '0.25rem 0' }}>
                {statsData.stats.completed_lab_reports} / {statsData.stats.total_lab_orders}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Pathology & biochemistry profiles
              </div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Pharmacy Stock Units
              </span>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f59e0b', margin: '0.25rem 0' }}>
                {statsData.stats.inventory_items} drugs
              </div>
              <div style={{ fontSize: '0.78rem', color: statsData.stats.low_stock_items > 0 ? '#dc2626' : 'var(--text-muted)' }}>
                {statsData.stats.low_stock_items} low stock alerts
              </div>
            </div>
          </div>

          {/* Hospital Profile & Bed Capacity Card */}
          <div className="card">
            <div className="card-header">
              <h3 style={{ fontSize: '1.15rem' }}>Facility Infrastructure & ABDM Registration</h3>
              <span className="badge badge-success">ABDM Health Facility Registered</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>Facility Name:</span>
                <strong>{statsData.hospital.name}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>ABDM Facility ID:</span>
                <strong style={{ fontFamily: 'monospace', color: 'var(--primary)' }}>{statsData.hospital.abdm_facility_id}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>Location:</span>
                <strong>{statsData.hospital.city}, {statsData.hospital.state}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'block' }}>Total Inpatient Beds:</span>
                <strong>{statsData.hospital.total_beds} Beds (Operational)</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STAFF DIRECTORY */}
      {activeTab === 'staff' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>Hospital Medical & Administrative Staff</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Registered doctors, receptionists, lab technicians, and pharmacists
              </p>
            </div>
            <button onClick={() => setActiveTab('add_staff')} className="btn btn-primary btn-sm">
              <UserPlus size={14} /> Add Staff Member
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Staff Name & Email</th>
                  <th>Role</th>
                  <th>Specialization / Dept</th>
                  <th>Qualification & Reg #</th>
                  <th>Chamber / Room</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map(member => (
                  <tr key={member.id}>
                    <td>
                      <strong>{member.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{member.email} • {member.phone}</div>
                    </td>
                    <td>
                      <span className={`badge ${
                        member.role === 'doctor' ? 'badge-primary' :
                        member.role === 'laboratory' ? 'badge-indigo' :
                        member.role === 'pharmacy' ? 'badge-warning' : 'badge-subtle'
                      }`}>
                        {member.role}
                      </span>
                    </td>
                    <td>{member.specialization || 'Hospital Operations'}</td>
                    <td>
                      <div>{member.qualification || '-'}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{member.reg_number}</div>
                    </td>
                    <td>{member.opd_room || 'Room 1'}</td>
                    <td>
                      <span className="badge badge-success">
                        <CheckCircle size={11} /> Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ADD STAFF MEMBER */}
      {activeTab === 'add_staff' && (
        <div style={{ maxWidth: '750px', margin: '0 auto' }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>Onboard Hospital Staff / Doctor</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Add a doctor or staff member with role-based access to MediLink
                </p>
              </div>
            </div>

            <form onSubmit={handleAddStaff}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Sunita Mehra"
                    value={staffForm.name}
                    onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. dr.sunita@aiims.edu"
                    value={staffForm.email}
                    onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Role *
                  </label>
                  <select
                    value={staffForm.role}
                    onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  >
                    <option value="doctor">Doctor (Consultant)</option>
                    <option value="reception">Receptionist (Front Desk)</option>
                    <option value="laboratory">Laboratory Pathologist</option>
                    <option value="pharmacy">Pharmacist</option>
                    <option value="hospital_admin">Hospital Admin</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Specialization
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Cardiology, Pediatrics"
                    value={staffForm.specialization}
                    onChange={(e) => setStaffForm({ ...staffForm, specialization: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Qualification
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MBBS, MD, DM"
                    value={staffForm.qualification}
                    onChange={(e) => setStaffForm({ ...staffForm, qualification: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Council Registration Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MCI-2012-99812"
                    value={staffForm.reg_number}
                    onChange={(e) => setStaffForm({ ...staffForm, reg_number: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    OPD Room / Counter
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. OPD-106"
                    value={staffForm.opd_room}
                    onChange={(e) => setStaffForm({ ...staffForm, opd_room: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 00000"
                    value={staffForm.phone}
                    onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('staff')}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdding}
                  className="btn btn-primary"
                >
                  <UserPlus size={16} />
                  {isAdding ? 'Adding...' : 'Add Staff to Hospital'}
                </button>
              </div>

              {addSuccess && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#ecfdf5', color: '#065f46', borderRadius: '6px', textAlign: 'center', fontWeight: 600 }}>
                  ✓ Staff member added successfully!
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
