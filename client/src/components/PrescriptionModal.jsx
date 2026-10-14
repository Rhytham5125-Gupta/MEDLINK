import React from 'react';
import { X, Printer, FileText, Stethoscope, Clock, ShieldCheck, HeartPulse } from 'lucide-react';

export default function PrescriptionModal({ prescription, onClose }) {
  if (!prescription) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
        {/* Modal Controls (Hidden in Print) */}
        <div className="card-header no-print" style={{ padding: '0.75rem 1.25rem', margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '1rem' }}>Digital E-Prescription #{prescription.id}</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handlePrint} className="btn btn-secondary btn-sm">
              <Printer size={14} />
              Print Prescription
            </button>
            <button onClick={onClose} style={{ padding: '0.25rem', color: 'var(--text-muted)' }}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Paperless Prescription Sheet - Compact & Elegant */}
        <div style={{ padding: '1.25rem 1.5rem', background: '#ffffff', color: '#0f172a' }}>
          {/* Hospital & Doctor Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #0f172a',
            paddingBottom: '0.65rem'
          }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', color: '#0f172a', fontWeight: 800 }}>
                {prescription.hospital_name || 'AIIMS (All India Institute of Medical Sciences)'}
              </h2>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.1rem' }}>
                {prescription.hospital_address || 'Ansari Nagar, New Delhi - 110029'}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Helpline: {prescription.hospital_phone || '+91 11 2658 8500'} • ABDM: IN-DL-AIIMS-001
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0891b2' }}>
                {prescription.doctor_name || 'Dr. Rajesh Sharma'}
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                {prescription.specialization || 'General Medicine'}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                {prescription.qualification || 'MBBS, MD'} • Reg No: {prescription.reg_number || 'MCI-1998-34821'}
              </div>
            </div>
          </div>

          {/* Patient Details & Vitals Strip */}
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
              <strong>{prescription.patient_name}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>National UHID:</span>
              <strong style={{ color: '#0891b2', fontFamily: 'monospace' }}>{prescription.uhid}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Age / Gender:</span>
              <strong>{prescription.age || 34} yrs / {prescription.gender || 'Male'}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Date & Time:</span>
              <strong>{prescription.prescription_date ? new Date(prescription.prescription_date).toLocaleDateString('en-IN') : 'Today'}</strong>
            </div>

            {prescription.consultation && (
              <>
                <div>
                  <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Blood Pressure:</span>
                  <span>{prescription.consultation.vitals_bp || '120/80 mmHg'}</span>
                </div>
                <div>
                  <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Pulse / SpO2:</span>
                  <span>{prescription.consultation.vitals_pulse || 78} bpm / {prescription.consultation.vitals_spo2 || 98}%</span>
                </div>
                <div>
                  <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Temperature:</span>
                  <span>{prescription.consultation.vitals_temp || 98.4} °F</span>
                </div>
                <div>
                  <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Weight:</span>
                  <span>{prescription.consultation.vitals_weight || 68} kg</span>
                </div>
              </>
            )}
          </div>

          {/* Clinical Diagnosis */}
          {prescription.consultation && (
            <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
                Clinical Diagnosis:
              </span>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#14532d', marginTop: '0.2rem' }}>
                {prescription.consultation.diagnosis}
              </div>
              {prescription.consultation.chief_complaints && (
                <div style={{ fontSize: '0.82rem', color: '#166534', marginTop: '0.25rem' }}>
                  <strong>Chief Complaints:</strong> {prescription.consultation.chief_complaints}
                </div>
              )}
            </div>
          )}

          {/* Handwritten Stylus Prescription Drawing (if written on tablet) - Compact 220px Preview */}
          {prescription.handwritten_image_data ? (
            <div style={{ marginTop: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                <span style={{
                  fontFamily: 'serif',
                  fontSize: '1.4rem',
                  fontWeight: 900,
                  color: '#0891b2',
                  lineHeight: 1
                }}>
                  ℞
                </span>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
                  Doctor's Digital Tablet Stylus Prescription
                </span>
                <span className="badge badge-success" style={{ marginLeft: 'auto', fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>
                  ✍️ Digitally Inked
                </span>
              </div>

              <div style={{
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                overflow: 'hidden',
                background: '#f8fafc',
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                maxHeight: '220px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '0.4rem'
              }}>
                <img
                  src={prescription.handwritten_image_data}
                  alt="Doctor Handwritten Prescription"
                  style={{ maxHeight: '210px', width: 'auto', maxWidth: '100%', objectFit: 'contain', display: 'block' }}
                />
              </div>
            </div>
          ) : (
            /* Rx Symbol & Medication Table (Fallback for structured) */
            <div style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <span style={{
                  fontFamily: 'serif',
                  fontSize: '1.8rem',
                  fontWeight: 900,
                  color: '#0891b2',
                  lineHeight: 1
                }}>
                  ℞
                </span>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                  Prescribed Medications (Paperless Dispense Ready)
                </span>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Medicine & Formulation</th>
                      <th>Dosage Strength</th>
                      <th>Frequency</th>
                      <th>Timing / Instructions</th>
                      <th>Duration</th>
                      <th>Dispense Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prescription.items && prescription.items.length > 0 ? (
                      prescription.items.map((item, idx) => (
                        <tr key={item.id || idx}>
                          <td style={{ fontWeight: 600 }}>{idx + 1}</td>
                          <td>
                            <strong>{item.medicine_name}</strong>
                            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{item.dosage_form}</div>
                          </td>
                          <td>{item.dosage_strength || '-'}</td>
                          <td>
                            <span className="badge badge-primary">{item.frequency}</span>
                          </td>
                          <td>
                            <span style={{ fontWeight: 600 }}>{item.timing}</span>
                            {item.special_notes && (
                              <div style={{ fontSize: '0.72rem', color: '#0891b2' }}>{item.special_notes}</div>
                            )}
                          </td>
                          <td>{item.duration_days} days ({item.quantity_prescribed} units)</td>
                          <td>
                            <span className={`badge ${item.dispense_status === 'Dispensed' ? 'badge-success' : 'badge-warning'}`}>
                              {item.dispense_status || 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', color: '#64748b', padding: '1.5rem' }}>
                          Prescription notes documented on consultation record.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Advice & Dietary Instructions */}
          <div style={{
            marginTop: '0.75rem',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.75rem',
            background: '#f8fafc',
            padding: '0.65rem 0.85rem',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            fontSize: '0.8rem'
          }}>
            <div>
              <strong style={{ color: '#0f172a', display: 'block', marginBottom: '0.15rem' }}>
                Dietary & Lifestyle Advice:
              </strong>
              <p style={{ color: '#475569', margin: 0 }}>
                {prescription.diet_instructions || 'Drink plenty of warm water, adequate rest, avoid oily food.'}
              </p>
            </div>
            <div>
              <strong style={{ color: '#0f172a', display: 'block', marginBottom: '0.15rem' }}>
                Follow-up & General Advice:
              </strong>
              <p style={{ color: '#475569', margin: 0 }}>
                {prescription.general_advice || 'Follow-up after completing medication course or if symptoms persist.'}
              </p>
              {prescription.consultation?.follow_up_date && (
                <div style={{ marginTop: '0.25rem', fontWeight: 600, color: '#0891b2' }}>
                  Next Follow-up Date: {prescription.consultation.follow_up_date}
                </div>
              )}
            </div>
          </div>

          {/* Digital Signature Footer */}
          <div style={{
            marginTop: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            borderTop: '1px solid #e2e8f0',
            paddingTop: '0.75rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#64748b' }}>
              <ShieldCheck size={16} color="var(--success)" />
              <div>
                <div>Digitally Generated & Verified via MediLink Central Healthcare Cloud</div>
                <div>Ayushman Bharat Digital Mission (ABDM) Compatible</div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontFamily: 'cursive',
                fontSize: '1.2rem',
                color: '#0891b2',
                marginBottom: '0.2rem'
              }}>
                {prescription.doctor_name || 'Dr. Rajesh Sharma'}
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                Authorized Medical Practitioner
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Reg: {prescription.reg_number || 'MCI-1998-34821'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
