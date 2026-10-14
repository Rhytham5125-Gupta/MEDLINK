import React, { useState, useEffect } from 'react';
import { 
  User, 
  CreditCard, 
  FileText, 
  FlaskConical, 
  Clock, 
  ShieldCheck, 
  HeartPulse, 
  Printer, 
  QrCode, 
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { apiPatients } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import HealthCardModal from '../components/HealthCardModal';
import PrescriptionModal from '../components/PrescriptionModal';
import LabReportModal from '../components/LabReportModal';

export default function PatientPortal({ activeHospital: propHospital }) {
  const { user, activeHospital: authHospital } = useAuth();
  const activeHospital = propHospital || authHospital || 'hosp-1';

  const [activeUhid, setActiveUhid] = useState(user?.uhid || '91-4521-8890-1234');
  const [patientData, setPatientData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Modals
  const [showHealthCard, setShowHealthCard] = useState(false);
  const [selectedRx, setSelectedRx] = useState(null);
  const [selectedLabReport, setSelectedLabReport] = useState(null);

  useEffect(() => {
    loadPatientProfile(activeUhid);
  }, [activeUhid]);

  const loadPatientProfile = async (uhid) => {
    try {
      setIsLoading(true);
      const data = await apiPatients.get(uhid);
      setPatientData(data);
    } catch (err) {
      console.error('Failed to load patient profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="portal-wrapper">
      {/* Top Banner & Patient Switcher */}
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
            <span style={{ color: 'var(--success)' }}>👤</span>
            Patient Digital Health Locker & ABHA Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            All-India Health Identity • Longitudinal Medical Records • Prescriptions • Diagnostic Reports
          </p>
        </div>

        {/* Patient Switcher for Demo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Switch Patient:</span>
          <select
            value={activeUhid}
            onChange={(e) => setActiveUhid(e.target.value)}
            style={{ fontWeight: 600, width: 'auto' }}
          >
            <option value="91-4521-8890-1234">Rahul Sharma (UHID: 91-4521-8890-1234)</option>
            <option value="91-7890-3412-5678">Priya Nair (UHID: 91-7890-3412-5678)</option>
            <option value="91-2309-8812-9901">Kavita Patel (UHID: 91-2309-8812-9901)</option>
          </select>
        </div>
      </div>

      {patientData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Quick Health Identity Card Banner */}
          <div style={{
            background: 'linear-gradient(135deg, #094067 0%, #0891b2 100%)',
            color: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem 2rem',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)' }}>
                  National Unique Health ID (UHID)
                </span>
                <span style={{ fontSize: '0.78rem', color: '#bae6fd' }}>• ABDM Verified</span>
              </div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.25rem 0', color: '#ffffff' }}>
                {patientData.full_name}
              </h2>
              <div style={{ fontSize: '1.1rem', fontFamily: 'monospace', fontWeight: 800, color: '#38bdf8', letterSpacing: '0.08em' }}>
                {patientData.uhid}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#e0f2fe', marginTop: '0.35rem' }}>
                ABHA: {patientData.abha_address} • {patientData.gender}, {patientData.age} yrs • Blood Group: <strong>{patientData.blood_group}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button
                onClick={() => setShowHealthCard(true)}
                className="btn"
                style={{
                  background: '#ffffff',
                  color: '#0891b2',
                  fontWeight: 700,
                  boxShadow: '0 4px 10px rgba(0,0,0,0.15)'
                }}
              >
                <CreditCard size={18} />
                View & Print National Health Card
              </button>
            </div>
          </div>

          {/* Active Appointments / Live Queue Tracker */}
          {patientData.appointments && patientData.appointments.length > 0 && (
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} color="var(--primary)" />
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>OPD Visits & Live Queue Tracker</h3>
                </div>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Token #</th>
                      <th>Hospital</th>
                      <th>Doctor</th>
                      <th>Date & Time</th>
                      <th>Symptoms</th>
                      <th>Live Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientData.appointments.map(apt => (
                      <tr key={apt.id}>
                        <td>
                          <span style={{
                            fontFamily: 'monospace',
                            fontWeight: 800,
                            color: 'var(--primary)',
                            background: 'var(--primary-light)',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '6px'
                          }}>
                            {apt.token_number}
                          </span>
                        </td>
                        <td>{apt.hospital_name}</td>
                        <td>{apt.doctor_name}</td>
                        <td>{apt.appointment_date} ({apt.appointment_time})</td>
                        <td>{apt.symptoms}</td>
                        <td>
                          <span className={`badge ${
                            apt.status === 'Waiting' ? 'badge-warning' :
                            apt.status === 'In-Consultation' ? 'badge-primary' :
                            apt.status === 'Completed' ? 'badge-success' : 'badge-indigo'
                          }`}>
                            {apt.status === 'Waiting' && <span className="pulse-dot" style={{ width: 6, height: 6 }}></span>}
                            {apt.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Longitudinal Medical Records: Grid of Prescriptions & Lab Reports */}
          <div className="grid-2">
            {/* Prescriptions Card */}
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={18} color="var(--primary)" />
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Digital Prescriptions ({patientData.prescriptions?.length || 0})</h3>
                </div>
              </div>

              {patientData.prescriptions && patientData.prescriptions.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {patientData.prescriptions.map(rx => (
                    <div
                      key={rx.id}
                      style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: 'var(--bg-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <strong style={{ fontSize: '0.95rem' }}>Prescription #{rx.id}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            Dr. {rx.doctor_name} • {new Date(rx.prescription_date).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedRx(rx)}
                          className="btn btn-primary btn-sm"
                        >
                          View Prescription
                        </button>
                      </div>

                      <div style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>
                        <strong>Medications:</strong> {rx.items?.map(i => i.medicine_name).join(', ') || 'Prescribed medications'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1rem 0' }}>
                  No past prescriptions on record.
                </p>
              )}
            </div>

            {/* Diagnostic Lab Reports Card */}
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FlaskConical size={18} color="var(--primary)" />
                  <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Diagnostic Lab Reports ({patientData.labOrders?.length || 0})</h3>
                </div>
              </div>

              {patientData.labOrders && patientData.labOrders.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {patientData.labOrders.map(order => (
                    <div
                      key={order.id}
                      style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: 'var(--bg-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <strong style={{ fontSize: '0.95rem' }}>{order.test_name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            Ordered: {new Date(order.ordered_at).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                        <div>
                          {order.status === 'Report Ready' || order.status === 'Reviewed by Doctor' ? (
                            <button
                              onClick={() => setSelectedLabReport(order)}
                              className="btn btn-primary btn-sm"
                            >
                              View Full Report
                            </button>
                          ) : (
                            <span className="badge badge-warning">{order.status}</span>
                          )}
                        </div>
                      </div>

                      {order.doctor_remarks && (
                        <div style={{
                          marginTop: '0.5rem',
                          padding: '0.5rem',
                          background: '#ecfdf5',
                          borderRadius: '6px',
                          border: '1px solid #a7f3d0',
                          fontSize: '0.78rem',
                          color: '#065f46'
                        }}>
                          <strong>Doctor's Online Tele-Consult:</strong> "{order.doctor_remarks}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1rem 0' }}>
                  No lab test orders on record.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Health Card Modal */}
      {showHealthCard && patientData && (
        <HealthCardModal
          patient={patientData}
          onClose={() => setShowHealthCard(false)}
        />
      )}

      {/* Prescription Modal */}
      {selectedRx && (
        <PrescriptionModal
          prescription={selectedRx}
          onClose={() => setSelectedRx(null)}
        />
      )}

      {/* Lab Report Modal */}
      {selectedLabReport && (
        <LabReportModal
          report={selectedLabReport}
          currentRole="patient"
          onClose={() => setSelectedLabReport(null)}
        />
      )}
    </div>
  );
}
