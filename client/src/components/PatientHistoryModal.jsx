import React, { useState, useEffect } from 'react';
import { 
  X, 
  FlaskConical, 
  FileText, 
  Calendar, 
  Activity, 
  AlertCircle, 
  CheckCircle, 
  Search, 
  Clock,
  Printer
} from 'lucide-react';
import { apiPatients } from '../utils/api';
import LabReportModal from './LabReportModal';
import PrescriptionModal from './PrescriptionModal';

export default function PatientHistoryModal({ initialUhid, onClose }) {
  const [uhid, setUhid] = useState(initialUhid || '91-4521-8890-1234');
  const [patientData, setPatientData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('lab_reports'); // 'lab_reports', 'prescriptions', 'consultations'

  // Nested View Modals
  const [viewingReport, setViewingReport] = useState(null);
  const [viewingRx, setViewingRx] = useState(null);

  useEffect(() => {
    if (uhid) {
      loadHistory(uhid);
    }
  }, [uhid]);

  const loadHistory = async (targetUhid) => {
    try {
      setIsLoading(true);
      const data = await apiPatients.get(targetUhid.trim());
      setPatientData(data);
    } catch (err) {
      console.error('Failed to load patient history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (uhid) loadHistory(uhid);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '920px' }}>
        {/* Header */}
        <div className="card-header" style={{ padding: '1.25rem 1.5rem', margin: 0, background: '#f8fafc' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>
                Patient Longitudinal Medical History & Previous Reports
              </h3>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
              Centralized all-India clinical records linked to Patient UHID
            </p>
          </div>

          <button onClick={onClose} style={{ color: 'var(--text-muted)', padding: '0.25rem' }}>
            <X size={22} />
          </button>
        </div>

        {/* Search Bar & Patient Summary */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="text"
              placeholder="Search by Patient UHID (e.g. 91-4521-8890-1234)..."
              value={uhid}
              onChange={(e) => setUhid(e.target.value)}
              style={{ flex: 1, fontFamily: 'monospace', fontWeight: 700 }}
            />
            <button type="submit" disabled={isLoading} className="btn btn-primary btn-sm">
              <Search size={15} />
              {isLoading ? 'Fetching...' : 'Fetch Records'}
            </button>
          </form>

          {patientData && (
            <div style={{
              background: 'var(--bg-subtle)',
              padding: '0.85rem 1rem',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}>
              <div>
                <strong style={{ fontSize: '1.1rem' }}>{patientData.full_name}</strong>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary)', marginLeft: '0.5rem' }}>
                  UHID: {patientData.uhid}
                </span>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {patientData.gender}, {patientData.age} yrs • Blood Group: <strong>{patientData.blood_group}</strong> • Phone: {patientData.phone}
                </div>
              </div>

              {patientData.allergies && patientData.allergies !== 'None' && (
                <div style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  color: '#b91c1c',
                  fontSize: '0.75rem',
                  fontWeight: 600
                }}>
                  ⚠️ Allergies: {patientData.allergies}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tab Selection */}
        <div style={{
          display: 'flex',
          padding: '0.5rem 1.5rem',
          background: '#f8fafc',
          borderBottom: '1px solid var(--border)',
          gap: '0.5rem'
        }}>
          <button
            onClick={() => setActiveTab('lab_reports')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              fontWeight: activeTab === 'lab_reports' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'lab_reports' ? '#ffffff' : 'transparent',
              color: activeTab === 'lab_reports' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'lab_reports' ? 'var(--shadow-sm)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <FlaskConical size={16} />
            Previous Lab Reports ({patientData?.labOrders?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab('prescriptions')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              fontWeight: activeTab === 'prescriptions' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'prescriptions' ? '#ffffff' : 'transparent',
              color: activeTab === 'prescriptions' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'prescriptions' ? 'var(--shadow-sm)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <FileText size={16} />
            Previous Prescriptions ({patientData?.prescriptions?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab('consultations')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              fontWeight: activeTab === 'consultations' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'consultations' ? '#ffffff' : 'transparent',
              color: activeTab === 'consultations' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'consultations' ? 'var(--shadow-sm)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <Activity size={16} />
            Past Consultations & Vitals ({patientData?.consultations?.length || 0})
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '1.5rem', maxHeight: '55vh', overflowY: 'auto' }}>
          {/* TAB 1: PREVIOUS LAB REPORTS */}
          {activeTab === 'lab_reports' && (
            <div>
              {patientData?.labOrders && patientData.labOrders.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {patientData.labOrders.map(order => (
                    <div
                      key={order.id}
                      style={{
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: '#ffffff',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                        <div>
                          <h4 style={{ fontSize: '1.05rem', margin: 0, color: '#0f172a' }}>
                            {order.test_name}
                          </h4>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            Ordered: {new Date(order.ordered_at).toLocaleString('en-IN')} • By: {order.doctor_name || 'Attending Physician'}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span className={`badge ${
                            order.status === 'Report Ready' || order.status === 'Reviewed by Doctor' ? 'badge-success' : 'badge-warning'
                          }`}>
                            {order.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => setViewingReport(order)}
                            className="btn btn-primary btn-sm"
                          >
                            Inspect Full Report
                          </button>
                        </div>
                      </div>

                      {/* Display Key Findings & Doctor Remarks */}
                      {order.findings_summary && (
                        <div style={{
                          background: '#f0f9ff',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '6px',
                          border: '1px solid #bae6fd',
                          fontSize: '0.82rem',
                          color: '#0369a1',
                          marginBottom: '0.5rem'
                        }}>
                          <strong>Lab Findings:</strong> {order.findings_summary}
                        </div>
                      )}

                      {order.doctor_remarks && (
                        <div style={{
                          background: '#ecfdf5',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '6px',
                          border: '1px solid #a7f3d0',
                          fontSize: '0.82rem',
                          color: '#065f46'
                        }}>
                          <strong>Doctor's Online Remarks:</strong> "{order.doctor_remarks}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No previous laboratory reports found for this patient.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PREVIOUS PRESCRIPTIONS */}
          {activeTab === 'prescriptions' && (
            <div>
              {patientData?.prescriptions && patientData.prescriptions.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {patientData.prescriptions.map(rx => (
                    <div
                      key={rx.id}
                      style={{
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: '#ffffff',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <strong style={{ fontSize: '1rem' }}>Prescription #{rx.id}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            Date: {new Date(rx.prescription_date).toLocaleDateString('en-IN')} • Dr. {rx.doctor_name} ({rx.hospital_name})
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setViewingRx(rx)}
                          className="btn btn-secondary btn-sm"
                        >
                          View Full Prescription
                        </button>
                      </div>

                      <div style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                        <strong>Prescribed Medicines:</strong>
                        <ul style={{ margin: '0.35rem 0 0 1.25rem', fontSize: '0.82rem', color: '#334155' }}>
                          {rx.items && rx.items.map((it, i) => (
                            <li key={i}>
                              <strong>{it.medicine_name}</strong> ({it.dosage_strength || ''}) — {it.frequency} ({it.timing}) for {it.duration_days} days
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No previous prescriptions found for this patient.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PAST CONSULTATIONS & VITALS */}
          {activeTab === 'consultations' && (
            <div>
              {patientData?.consultations && patientData.consultations.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {patientData.consultations.map(con => (
                    <div
                      key={con.id}
                      style={{
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)',
                        background: '#ffffff'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>
                            Diagnosis: {con.diagnosis}
                          </strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {new Date(con.consultation_date).toLocaleString('en-IN')} • Dr. {con.doctor_name}
                          </div>
                        </div>
                      </div>

                      {con.chief_complaints && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                          <strong>Chief Complaints:</strong> {con.chief_complaints}
                        </div>
                      )}

                      <div style={{
                        display: 'flex',
                        gap: '1rem',
                        background: 'var(--bg-subtle)',
                        padding: '0.5rem 0.75rem',
                        borderRadius: '6px',
                        fontSize: '0.78rem',
                        color: 'var(--text-muted)'
                      }}>
                        <span>BP: <strong>{con.vitals_bp || '-'}</strong></span>
                        <span>Pulse: <strong>{con.vitals_pulse || '-'} bpm</strong></span>
                        <span>SpO2: <strong>{con.vitals_spo2 || '-'}%</strong></span>
                        <span>Temp: <strong>{con.vitals_temp || '-'}°F</strong></span>
                        <span>Weight: <strong>{con.vitals_weight || '-'} kg</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No past consultation notes found.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sub-modals for detail inspection */}
      {viewingReport && (
        <LabReportModal
          report={viewingReport}
          currentRole="doctor"
          onClose={() => setViewingReport(null)}
        />
      )}

      {viewingRx && (
        <PrescriptionModal
          prescription={viewingRx}
          onClose={() => setViewingRx(null)}
        />
      )}
    </div>
  );
}
