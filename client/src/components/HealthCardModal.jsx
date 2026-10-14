import React from 'react';
import { X, Printer, Shield, QrCode, Phone, HeartPulse, AlertTriangle } from 'lucide-react';

export default function HealthCardModal({ patient, onClose }) {
  if (!patient) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
        <div className="card-header no-print" style={{ padding: '1rem 1.5rem', margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.1rem' }}>National Digital Health Card</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handlePrint} className="btn btn-secondary btn-sm">
              <Printer size={15} />
              Print
            </button>
            <button onClick={onClose} style={{ padding: '0.25rem', color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* The Digital Card itself */}
        <div style={{ padding: '1.5rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #094067 0%, #155e75 100%)',
            color: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            boxShadow: '0 10px 25px -5px rgba(9, 64, 103, 0.4)',
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.15)'
          }}>
            {/* Background watermark */}
            <div style={{
              position: 'absolute',
              right: '-20px',
              bottom: '-20px',
              opacity: 0.08,
              pointerEvents: 'none'
            }}>
              <HeartPulse size={200} color="#ffffff" />
            </div>

            {/* Card Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7dd3fc', fontWeight: 600 }}>
                  Government of India • Ministry of Health
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                  MediLink National Health ID (UHID)
                </div>
              </div>
              <div style={{
                background: 'rgba(255,255,255,0.15)',
                padding: '0.3rem 0.6rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 700,
                backdropFilter: 'blur(4px)'
              }}>
                ABDM Verified
              </div>
            </div>

            {/* Middle Section: Patient Details + QR Code */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.2 }}>
                  {patient.full_name}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#bae6fd', marginTop: '0.2rem' }}>
                  ABHA: {patient.abha_address || `${patient.uhid}@abdm`}
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.6rem',
                  marginTop: '1rem',
                  fontSize: '0.8rem'
                }}>
                  <div>
                    <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Gender / Age:</span>
                    <div style={{ fontWeight: 600 }}>{patient.gender} / {patient.age || 30} yrs</div>
                  </div>
                  <div>
                    <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Blood Group:</span>
                    <div style={{ fontWeight: 700, color: '#fca5a5' }}>{patient.blood_group || 'O+'}</div>
                  </div>
                  <div>
                    <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Phone:</span>
                    <div style={{ fontWeight: 600 }}>{patient.phone}</div>
                  </div>
                  <div>
                    <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>State / City:</span>
                    <div style={{ fontWeight: 600 }}>{patient.city}, {patient.state}</div>
                  </div>
                </div>
              </div>

              {/* QR Code Container */}
              <div style={{
                background: '#ffffff',
                padding: '0.5rem',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
              }}>
                <svg width="100" height="100" viewBox="0 0 100 100">
                  {/* Stylized QR Code Mock */}
                  <rect x="0" y="0" width="100" height="100" fill="#ffffff" />
                  <rect x="10" y="10" width="25" height="25" fill="#0f172a" />
                  <rect x="15" y="15" width="15" height="15" fill="#ffffff" />
                  <rect x="19" y="19" width="7" height="7" fill="#0f172a" />

                  <rect x="65" y="10" width="25" height="25" fill="#0f172a" />
                  <rect x="70" y="15" width="15" height="15" fill="#ffffff" />
                  <rect x="74" y="19" width="7" height="7" fill="#0f172a" />

                  <rect x="10" y="65" width="25" height="25" fill="#0f172a" />
                  <rect x="15" y="70" width="15" height="15" fill="#ffffff" />
                  <rect x="19" y="74" width="7" height="7" fill="#0f172a" />

                  {/* Matrix bits */}
                  <rect x="42" y="15" width="6" height="6" fill="#0f172a" />
                  <rect x="52" y="25" width="6" height="6" fill="#0f172a" />
                  <rect x="42" y="38" width="16" height="6" fill="#0891b2" />
                  <rect x="65" y="45" width="6" height="12" fill="#0f172a" />
                  <rect x="48" y="55" width="12" height="6" fill="#0f172a" />
                  <rect x="65" y="68" width="12" height="12" fill="#0891b2" />
                  <rect x="42" y="75" width="6" height="10" fill="#0f172a" />
                  <rect x="82" y="82" width="8" height="8" fill="#0f172a" />
                </svg>
                <span style={{ color: '#0f172a', fontSize: '0.62rem', fontWeight: 700, marginTop: '0.2rem' }}>
                  SCAN FOR OPD
                </span>
              </div>
            </div>

            {/* Bottom 14-Digit UHID Bar */}
            <div style={{
              marginTop: '1.25rem',
              padding: '0.65rem 1rem',
              background: 'rgba(0,0,0,0.25)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: 'monospace'
            }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: '#94a3b8', display: 'block', textTransform: 'uppercase' }}>
                  Unique 14-Digit Patient Health ID (UHID)
                </span>
                <span style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '0.12em', color: '#38bdf8' }}>
                  {patient.uhid}
                </span>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.72rem', color: '#e2e8f0' }}>
                Valid across all hospitals in India
              </div>
            </div>

            {/* Medical alerts if any */}
            {patient.allergies && patient.allergies !== 'None' && (
              <div style={{
                marginTop: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.75rem',
                color: '#fef08a'
              }}>
                <AlertTriangle size={14} />
                <span><strong>Allergies:</strong> {patient.allergies}</span>
              </div>
            )}
          </div>

          <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Present this card or QR code at any Reception, Doctor OPD, Laboratory, or Pharmacy across India for seamless paperless care.
          </div>
        </div>
      </div>
    </div>
  );
}
