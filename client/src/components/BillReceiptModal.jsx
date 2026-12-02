import React from 'react';
import { X, Printer, Receipt, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';

export default function BillReceiptModal({ bill, onClose }) {
  if (!bill) return null;

  const isPaid = bill.status === 'Paid';
  const items = Array.isArray(bill.items) ? bill.items : [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        {/* Header Controls */}
        <div className="card-header no-print" style={{ padding: '0.85rem 1.25rem', margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Receipt size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '1rem', margin: 0 }}>
              {isPaid ? 'Official Payment Receipt' : 'Itemized Treatment Bill'} • {bill.bill_number}
            </h3>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => window.print()} className="btn btn-secondary btn-sm">
              <Printer size={14} /> Print Receipt
            </button>
            <button onClick={onClose} style={{ padding: '0.25rem', color: 'var(--text-muted)' }}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div style={{ padding: '1.5rem', background: '#ffffff', color: '#0f172a' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #0f172a',
            paddingBottom: '0.85rem'
          }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                {bill.hospital_name || 'AIIMS (All India Institute of Medical Sciences)'}
              </h2>
              <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '0.2rem' }}>
                {bill.hospital_address || 'Sri Aurobindo Marg, New Delhi'} • {bill.hospital_phone || '+91 11 2658 8500'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                Nursing Desk: {bill.nurse_name || 'Sister Meera Nair'} ({bill.nursing_station || 'Nursing Station A'})
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className={`badge ${isPaid ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.78rem' }}>
                {isPaid ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                {isPaid ? 'PAID' : 'PENDING PAYMENT'}
              </span>
              <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', marginTop: '0.35rem' }}>
                {bill.bill_number}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {bill.created_at ? new Date(bill.created_at).toLocaleString('en-IN') : 'Today'}
              </div>
            </div>
          </div>

          {/* Patient Metadata */}
          <div style={{
            marginTop: '1rem',
            padding: '0.85rem 1rem',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.75rem',
            fontSize: '0.84rem'
          }}>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Patient Name</span>
              <strong>{bill.patient_name}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>National UHID</span>
              <strong style={{ color: '#0891b2', fontFamily: 'monospace' }}>{bill.uhid}</strong>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>Age / Gender</span>
              <strong>{bill.age || '--'} yrs / {bill.gender || '--'}</strong>
            </div>
          </div>

          {/* Treatment Summary & Notes */}
          <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              Treatments & Nursing Procedures Performed
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#134e4a', marginTop: '0.2rem' }}>
              {bill.treatments_summary}
            </div>
            {bill.nursing_notes && (
              <div style={{ fontSize: '0.8rem', color: '#115e59', marginTop: '0.35rem' }}>
                <strong>Nurse Notes:</strong> {bill.nursing_notes}
              </div>
            )}
          </div>

          {/* Itemized Charges */}
          <div className="table-container" style={{ marginTop: '1rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Treatment / Service</th>
                  <th>Category</th>
                  <th style={{ textAlign: 'center' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Rate (₹)</th>
                  <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td><span className="badge badge-subtle">{item.category}</span></td>
                    <td style={{ textAlign: 'center' }}>{item.qty}</td>
                    <td style={{ textAlign: 'right' }}>₹{Number(item.unit_price).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{Number(item.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div style={{
            marginTop: '1rem',
            paddingTop: '0.85rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{ fontSize: '0.78rem', color: '#475569' }}>
              {isPaid ? (
                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '0.6rem 0.85rem', borderRadius: '8px', color: '#065f46' }}>
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ShieldCheck size={15} /> Paid via {bill.payment_method || 'Razorpay'}
                  </div>
                  {bill.razorpay_payment_id && (
                    <div style={{ fontFamily: 'monospace', fontSize: '0.74rem', marginTop: '0.2rem' }}>
                      Payment ID: {bill.razorpay_payment_id}
                    </div>
                  )}
                  {bill.paid_at && (
                    <div style={{ fontSize: '0.72rem', marginTop: '0.1rem' }}>
                      Settled: {new Date(bill.paid_at).toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              ) : (
                <span>Patient can pay directly via UPI or Card from the Patient Health Locker.</span>
              )}
            </div>

            <div style={{ minWidth: '220px', textAlign: 'right' }}>
              <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '0.25rem' }}>
                Subtotal: <strong>₹{Number(bill.subtotal).toFixed(2)}</strong>
              </div>
              {Number(bill.discount) > 0 && (
                <div style={{ fontSize: '0.84rem', color: '#16a34a', marginBottom: '0.25rem' }}>
                  Scheme / Discount: <strong>-₹{Number(bill.discount).toFixed(2)}</strong>
                </div>
              )}
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', borderTop: '2px solid #0f172a', paddingTop: '0.35rem' }}>
                Total: ₹{Number(bill.total_amount).toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
