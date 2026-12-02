import React, { useState } from 'react';
import { X, Printer, FlaskConical, CheckCircle, AlertCircle, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { apiLab } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function LabReportModal({ report, onClose, onReviewSubmitted, currentRole = 'doctor' }) {
  if (!report) return null;

  const { user } = useAuth();
  const [remarks, setRemarks] = useState(report.doctor_remarks || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  let parameters = [];
  try {
    parameters = report.parameters_json ? JSON.parse(report.parameters_json) : [];
  } catch (e) {
    parameters = [];
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDoctorSubmitReview = async (e) => {
    e.preventDefault();
    if (!remarks.trim()) return;

    try {
      setIsSubmitting(true);
      await apiLab.submitReview(report.report_id || report.id, user?.id || 'user-doc-1', remarks);
      setSuccessMsg('Online doctor consultation remarks saved and synced with patient record!');
      if (onReviewSubmitted) onReviewSubmitted();
    } catch (err) {
      alert('Failed to submit doctor consultation remarks: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '780px' }}>
        {/* Controls */}
        <div className="card-header no-print" style={{ padding: '1rem 1.5rem', margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FlaskConical size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.1rem' }}>Diagnostic Laboratory Report</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handlePrint} className="btn btn-secondary btn-sm">
              <Printer size={15} />
              Print Report
            </button>
            <button onClick={onClose} style={{ padding: '0.25rem', color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Diagnostic Report Sheet */}
        <div style={{ padding: '2rem', background: '#ffffff', color: '#0f172a' }}>
          {/* Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: '2px solid #0891b2',
            paddingBottom: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0891b2', textTransform: 'uppercase' }}>
                Central Diagnostic & Pathology Wing
              </div>
              <h2 style={{ fontSize: '1.35rem', color: '#0f172a', fontWeight: 800 }}>
                {report.report_title || report.test_name || 'Laboratory Diagnostic Report'}
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Report Ref: {report.report_id || report.id || 'REP-001'} • Category: {report.test_category || 'Pathology'}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className="badge badge-success" style={{ marginBottom: '0.35rem' }}>
                <CheckCircle size={12} /> Verified & Published
              </span>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Report Date: {report.report_created_at ? new Date(report.report_created_at).toLocaleString('en-IN') : 'Recent'}
              </div>
            </div>
          </div>

          {/* Patient & Referring Doctor Details */}
          <div style={{
            marginTop: '1rem',
            padding: '0.85rem 1rem',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.75rem',
            fontSize: '0.85rem'
          }}>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Patient Name:</span>
              <strong>{report.patient_name}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Unique Health ID (UHID):</span>
              <strong style={{ color: '#0891b2', fontFamily: 'monospace' }}>{report.uhid}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Referring Doctor:</span>
              <strong>{report.doctor_name || 'Dr. Rajesh Sharma'}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Sample Type:</span>
              <strong>{report.sample_type || 'Blood (EDTA)'}</strong>
            </div>
          </div>

          {/* Findings Summary */}
          {report.findings_summary && (
            <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0369a1', textTransform: 'uppercase' }}>
                Pathological Impression & Summary:
              </span>
              <p style={{ fontSize: '0.85rem', color: '#0c4a6e', margin: '0.25rem 0 0 0' }}>
                {report.findings_summary}
              </p>
            </div>
          )}

          {/* Parameter Values Table */}
          <div style={{ marginTop: '1.25rem' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.65rem' }}>Automated Diagnostic Parameters</h4>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Test Parameter</th>
                    <th>Observed Result</th>
                    <th>Biological Reference Range</th>
                    <th>Unit</th>
                    <th>Diagnostic Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {parameters.length > 0 ? (
                    parameters.map((param, idx) => {
                      const isAbnormal = param.flag && (param.flag.toLowerCase().includes('high') || param.flag.toLowerCase().includes('low'));
                      return (
                        <tr key={idx} style={{ backgroundColor: isAbnormal ? '#fffbeb' : 'transparent' }}>
                          <td style={{ fontWeight: 600 }}>{param.name}</td>
                          <td style={{ fontWeight: 700, color: isAbnormal ? '#dc2626' : '#0f172a' }}>
                            {param.value}
                          </td>
                          <td style={{ color: '#475569' }}>{param.normal_range}</td>
                          <td style={{ color: '#64748b', fontSize: '0.8rem' }}>{param.unit}</td>
                          <td>
                            {isAbnormal ? (
                              <span className="badge badge-danger">
                                <AlertCircle size={12} /> {param.flag}
                              </span>
                            ) : (
                              <span className="badge badge-success">
                                <CheckCircle size={12} /> {param.flag || 'Normal'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', color: '#64748b', padding: '1rem' }}>
                        Document scan attached or qualitative test completed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Doctor Online Consultation & Remarks Section */}
          <div style={{
            marginTop: '1.5rem',
            padding: '1.25rem',
            background: '#f8fafc',
            border: '2px dashed #0891b2',
            borderRadius: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <MessageSquare size={18} color="var(--primary)" />
              <h4 style={{ fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>
                Doctor's Online Consultation & Clinical Remarks
              </h4>
            </div>

            {report.doctor_remarks ? (
              <div style={{ background: '#ecfdf5', padding: '0.85rem', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#065f46', marginBottom: '0.25rem' }}>
                  Consulting Physician Advice (Online Tele-Consult):
                </div>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#064e3b', fontWeight: 500 }}>
                  "{report.doctor_remarks}"
                </p>
                {report.doctor_reviewed_at && (
                  <div style={{ fontSize: '0.72rem', color: '#047857', marginTop: '0.4rem' }}>
                    Reviewed Online: {new Date(report.doctor_reviewed_at).toLocaleString('en-IN')}
                  </div>
                )}
              </div>
            ) : (
              <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0 0 0.75rem 0' }}>
                No online doctor remarks submitted yet. Doctor can review this report online and provide tele-consult advice below.
              </p>
            )}

            {/* Doctor Review Form (only when an uploaded report exists) */}
            {(currentRole === 'doctor' || currentRole === 'hospital_admin') && (report.report_id || report.report_title) && (
              <form onSubmit={handleDoctorSubmitReview} style={{ marginTop: '0.85rem' }} className="no-print">
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '0.35rem' }}>
                  Write Online Consultation Advice on this Report:
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g. Mild infection confirmed. Continue prescribed antibiotics for 5 days. Repeat CBC if fever persists."
                    required
                    style={{ flex: 1 }}
                  />
                  <button type="submit" disabled={isSubmitting} className="btn btn-primary">
                    <Send size={15} />
                    {isSubmitting ? 'Saving...' : 'Submit Online Advice'}
                  </button>
                </div>
                {successMsg && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--success)', marginTop: '0.4rem', fontWeight: 600 }}>
                    {successMsg}
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Footer Signature */}
          <div style={{
            marginTop: '1.75rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #e2e8f0',
            paddingTop: '1rem',
            fontSize: '0.78rem',
            color: '#64748b'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={16} color="var(--success)" />
              <span>Diagnostic Quality Certified • NABL Accredited Laboratory</span>
            </div>
            <div>
              <strong>Verified by:</strong> {report.verified_by || 'Dr. Vikram Rao, MD (Pathology)'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
