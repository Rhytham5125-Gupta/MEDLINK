import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Users, 
  Clock, 
  FileText, 
  FlaskConical, 
  PenTool, 
  CheckCircle, 
  AlertTriangle, 
  HeartPulse, 
  Search, 
  MessageSquare,
  History,
  LogOut,
  FolderOpen
} from 'lucide-react';
import { apiDoctors, apiPatients, apiPrescriptions, apiLab } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StylusPrescriptionPad from '../components/StylusPrescriptionPad';
import PatientHistoryModal from '../components/PatientHistoryModal';
import PrescriptionModal from '../components/PrescriptionModal';
import LabReportModal from '../components/LabReportModal';

export default function DoctorPortal({ activeHospital: propHospital }) {
  const { user, logout, activeHospital: authHospital } = useAuth();
  const activeHospital = propHospital || authHospital || 'hosp-1';
  const doctorId = user?.id || 'user-doc-1';

  const [activeTab, setActiveTab] = useState('queue'); // 'queue', 'consult', 'online_reports'
  
  // Consultation Mode: Default to 'tablet_stylus' as requested!
  const [consultationMode, setConsultationMode] = useState('tablet_stylus'); // 'tablet_stylus' or 'structured'

  // Queue state
  const [queue, setQueue] = useState([]);
  const [queueStats, setQueueStats] = useState({ total_today: 0, waiting: 0, completed: 0 });
  const [isLoadingQueue, setIsLoadingQueue] = useState(false);

  // Active consultation patient
  const [activePatient, setActivePatient] = useState(null);
  const [activeAppointment, setActiveAppointment] = useState(null);

  // Previous Reports & History Modal
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyTargetUhid, setHistoryTargetUhid] = useState('');

  // Modals
  const [generatedRx, setGeneratedRx] = useState(null);
  const [isSubmittingConsult, setIsSubmittingConsult] = useState(false);

  // Online Lab Reports Review Tab
  const [labReviewUhid, setLabReviewUhid] = useState('91-4521-8890-1234');
  const [patientLabReports, setPatientLabReports] = useState([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [selectedReportForReview, setSelectedReportForReview] = useState(null);

  useEffect(() => {
    loadQueue();
  }, [doctorId, activeHospital]);

  const loadQueue = async () => {
    try {
      setIsLoadingQueue(true);
      const res = await apiDoctors.getQueue(doctorId);
      setQueue(res.queue || []);
      setQueueStats(res.stats || { total_today: 0, waiting: 0, completed: 0 });
    } catch (err) {
      console.error('Failed to load doctor queue:', err);
    } finally {
      setIsLoadingQueue(false);
    }
  };

  const startConsultation = async (appointment) => {
    try {
      const patient = await apiPatients.get(appointment.uhid);
      setActivePatient(patient);
      setActiveAppointment(appointment);
      setHistoryTargetUhid(patient.uhid);
      setActiveTab('consult');
      setConsultationMode('tablet_stylus'); // Always start in tablet stylus mode
    } catch (err) {
      alert('Failed to load patient: ' + err.message);
    }
  };

  // Save freehand stylus prescription from tablet
  const handleSaveStylusPrescription = async ({ handwritten_image_data, diagnosis }) => {
    try {
      setIsSubmittingConsult(true);
      const res = await apiPrescriptions.create({
        appointment_id: activeAppointment ? activeAppointment.id : null,
        uhid: activePatient.uhid,
        doctor_id: doctorId,
        hospital_id: activeHospital,
        diagnosis: diagnosis || 'Clinical Consultation via Tablet Stylus',
        handwritten_image_data: handwritten_image_data,
        medicines: [],
        lab_tests: []
      });

      const fullRx = await apiPrescriptions.get(res.prescription_id);
      setGeneratedRx(fullRx);
      loadQueue();
      setActiveTab('queue');
    } catch (err) {
      alert('Failed to issue stylus prescription: ' + err.message);
    } finally {
      setIsSubmittingConsult(false);
    }
  };

  // Online Lab Review search
  const searchPatientReports = async (e) => {
    if (e) e.preventDefault();
    if (!labReviewUhid) return;
    try {
      setIsLoadingReports(true);
      const orders = await apiLab.getOrders({ uhid: labReviewUhid });
      setPatientLabReports(orders);
    } catch (err) {
      alert('Failed to fetch patient lab reports: ' + err.message);
    } finally {
      setIsLoadingReports(false);
    }
  };

  return (
    <div className="portal-wrapper">
      {/* Top Banner & Doctor Header */}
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
            <span style={{ color: 'var(--primary)' }}>🩺</span>
            Doctor Consultation & Digital Tablet Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {user?.name || 'Dr. Rajesh Sharma'} • {user?.specialization || 'General Medicine'} (OPD Chamber {user?.opd_room || '102'})
          </p>
        </div>

        {/* Action Buttons & Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Check Previous Reports Button */}
          <button
            onClick={() => {
              setHistoryTargetUhid(activePatient ? activePatient.uhid : '91-4521-8890-1234');
              setShowHistoryModal(true);
            }}
            className="btn btn-secondary"
            style={{ fontWeight: 700, borderColor: '#0891b2', color: '#0891b2', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <FolderOpen size={16} />
            Check Previous Reports & History
          </button>

          {/* Tab Buttons */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-subtle)',
            padding: '0.3rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)'
          }}>
            <button
              onClick={() => setActiveTab('queue')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-sm)',
                fontWeight: activeTab === 'queue' ? 700 : 500,
                fontSize: '0.85rem',
                background: activeTab === 'queue' ? '#ffffff' : 'transparent',
                color: activeTab === 'queue' ? 'var(--primary)' : 'var(--text-main)',
                boxShadow: activeTab === 'queue' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              Waiting Queue ({queueStats.waiting})
            </button>
            {activePatient && (
              <button
                onClick={() => setActiveTab('consult')}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: activeTab === 'consult' ? 700 : 500,
                  fontSize: '0.85rem',
                  background: activeTab === 'consult' ? '#ffffff' : 'transparent',
                  color: activeTab === 'consult' ? 'var(--primary)' : 'var(--text-main)',
                  boxShadow: activeTab === 'consult' ? 'var(--shadow-sm)' : 'none'
                }}
              >
                ✍️ Tablet Consult: {activePatient.full_name}
              </button>
            )}
            <button
              onClick={() => {
                setActiveTab('online_reports');
                searchPatientReports();
              }}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-sm)',
                fontWeight: activeTab === 'online_reports' ? 700 : 500,
                fontSize: '0.85rem',
                background: activeTab === 'online_reports' ? '#ffffff' : 'transparent',
                color: activeTab === 'online_reports' ? 'var(--primary)' : 'var(--text-main)',
                boxShadow: activeTab === 'online_reports' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              Online Lab Reviews
            </button>
          </div>

          <button
            onClick={logout}
            className="btn btn-secondary btn-sm"
            style={{ color: 'var(--danger)' }}
            title="Log Out of Doctor Portal"
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </div>

      {/* TAB 1: WAITING QUEUE */}
      {activeTab === 'queue' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>Active OPD Patient Queue</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Patients assigned to your chamber today
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={loadQueue} className="btn btn-secondary btn-sm">
                Refresh Queue
              </button>
            </div>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Token #</th>
                  <th>Patient Name & UHID</th>
                  <th>Age / Gender</th>
                  <th>Allergies & Medical Alerts</th>
                  <th>Chief Symptoms</th>
                  <th>Priority</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {queue.length > 0 ? (
                  queue.map(apt => (
                    <tr key={apt.id}>
                      <td>
                        <span style={{
                          fontFamily: 'monospace',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                          color: 'var(--primary)',
                          background: 'var(--primary-light)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '6px'
                        }}>
                          {apt.token_number}
                        </span>
                      </td>
                      <td>
                        <strong>{apt.patient_name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                          UHID: {apt.uhid}
                        </div>
                      </td>
                      <td>{apt.age || 30} yrs / {apt.gender}</td>
                      <td>
                        {apt.allergies && apt.allergies !== 'None' ? (
                          <span className="badge badge-danger">
                            <AlertTriangle size={11} /> {apt.allergies}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>None</span>
                        )}
                      </td>
                      <td>{apt.symptoms}</td>
                      <td>
                        <span className={`badge ${apt.priority === 'Emergency' ? 'badge-danger' : apt.priority === 'Urgent' ? 'badge-warning' : 'badge-subtle'}`}>
                          {apt.priority}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            onClick={() => startConsultation(apt)}
                            className="btn btn-primary btn-sm"
                          >
                            <PenTool size={14} /> Open Tablet Pad
                          </button>
                          <button
                            onClick={() => {
                              setHistoryTargetUhid(apt.uhid);
                              setShowHistoryModal(true);
                            }}
                            className="btn btn-secondary btn-sm"
                            title="Check past records"
                          >
                            <History size={14} /> Past Reports
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No patients in queue currently.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ACTIVE CONSULTATION VIA TABLET STYLUS PRESCRIPTION PAD */}
      {activeTab === 'consult' && activePatient && (
        <div>
          {/* Patient Header & Quick Record Inspector */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            marginBottom: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{activePatient.full_name}</h2>
                <span className="badge badge-primary" style={{ fontFamily: 'monospace' }}>
                  UHID: {activePatient.uhid}
                </span>
                <span className="badge badge-subtle">
                  {activePatient.gender}, {activePatient.age} yrs
                </span>
                <span className="badge badge-indigo">
                  Blood: {activePatient.blood_group || 'O+'}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Token: <strong>{activeAppointment?.token_number}</strong> • Symptoms: {activeAppointment?.symptoms || 'General Checkup'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  setHistoryTargetUhid(activePatient.uhid);
                  setShowHistoryModal(true);
                }}
                className="btn btn-secondary btn-sm"
                style={{ fontWeight: 700, borderColor: '#0891b2', color: '#0891b2' }}
              >
                <FolderOpen size={15} /> Check Previous Reports ({activePatient.uhid})
              </button>

              {activePatient.allergies && activePatient.allergies !== 'None' && (
                <div style={{
                  background: '#fef2f2',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  fontSize: '0.75rem',
                  fontWeight: 700
                }}>
                  ⚠️ Allergy: {activePatient.allergies}
                </div>
              )}
            </div>
          </div>

          {/* THE DIGITAL TABLET STYLUS PRESCRIPTION PAD (No tedious boxes to fill!) */}
          <StylusPrescriptionPad
            patient={activePatient}
            appointment={activeAppointment}
            doctor={user}
            hospital={{ name: 'AIIMS (All India Institute of Medical Sciences)' }}
            onSavePrescription={handleSaveStylusPrescription}
            onCancel={() => setActiveTab('queue')}
            onOpenHistory={() => {
              setHistoryTargetUhid(activePatient.uhid);
              setShowHistoryModal(true);
            }}
            isSubmitting={isSubmittingConsult}
          />
        </div>
      )}

      {/* TAB 3: ONLINE LAB REPORT REVIEWS */}
      {activeTab === 'online_reports' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FlaskConical size={20} color="var(--primary)" />
                Review Patient Lab Reports & Consult Online
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                View diagnostic results uploaded by the lab and provide online clinical advice without paper reports
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={searchPatientReports} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <input
              type="text"
              placeholder="Enter Patient UHID (e.g. 91-4521-8890-1234)..."
              value={labReviewUhid}
              onChange={(e) => setLabReviewUhid(e.target.value)}
              style={{ flex: 1, fontFamily: 'monospace', fontWeight: 700 }}
            />
            <button type="submit" disabled={isLoadingReports} className="btn btn-primary">
              <Search size={16} />
              {isLoadingReports ? 'Fetching...' : 'Fetch Lab Reports'}
            </button>
          </form>

          {/* Orders Table */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Patient Name & UHID</th>
                  <th>Test Name</th>
                  <th>Status</th>
                  <th>Doctor Review Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patientLabReports.length > 0 ? (
                  patientLabReports.map(order => (
                    <tr key={order.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{order.id}</td>
                      <td>
                        <strong>{order.patient_name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                          {order.uhid}
                        </div>
                      </td>
                      <td>
                        <strong>{order.test_name}</strong>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{order.test_category}</div>
                      </td>
                      <td>
                        <span className={`badge ${
                          order.status === 'Report Ready' ? 'badge-success' :
                          order.status === 'Testing In-Progress' ? 'badge-warning' :
                          order.status === 'Reviewed by Doctor' ? 'badge-primary' : 'badge-subtle'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        {order.doctor_remarks ? (
                          <div style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>
                            ✓ Reviewed: "{order.doctor_remarks.substring(0, 30)}..."
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: '#b45309' }}>
                            Pending Online Review
                          </span>
                        )}
                      </td>
                      <td>
                        {order.report_id ? (
                          <button
                            onClick={() => setSelectedReportForReview(order)}
                            className="btn btn-primary btn-sm"
                          >
                            <MessageSquare size={14} /> View & Advise Online
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                            Awaiting Lab Upload
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      Enter a patient UHID above to pull diagnostic records. (Try: 91-4521-8890-1234)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Patient Previous History & Reports Modal */}
      {showHistoryModal && (
        <PatientHistoryModal
          initialUhid={historyTargetUhid}
          onClose={() => setShowHistoryModal(false)}
        />
      )}

      {/* Generated Prescription Modal */}
      {generatedRx && (
        <PrescriptionModal
          prescription={generatedRx}
          onClose={() => setGeneratedRx(null)}
        />
      )}

      {/* Lab Report Review Modal */}
      {selectedReportForReview && (
        <LabReportModal
          report={selectedReportForReview}
          currentRole="doctor"
          onClose={() => setSelectedReportForReview(null)}
          onReviewSubmitted={() => {
            searchPatientReports();
          }}
        />
      )}
    </div>
  );
}
