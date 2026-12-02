import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  Search,
  Plus,
  Trash2,
  Receipt,
  CheckCircle2,
  Clock,
  Smartphone,
  CreditCard,
  UserCheck,
  Printer,
  Send
} from 'lucide-react';
import { apiAppointments, apiPatients, apiBilling } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import BillReceiptModal from '../components/BillReceiptModal';

const TREATMENT_CATALOG = [
  { name: 'OPD Specialist Consultation', category: 'Consultation', unit_price: 500 },
  { name: 'Vitals & Triage Monitoring', category: 'Nursing Care', unit_price: 150 },
  { name: 'IV Cannulation & Saline Infusion', category: 'Procedure', unit_price: 450 },
  { name: 'IM / IV Injection Administration', category: 'Medication Care', unit_price: 180 },
  { name: 'Nebulization Therapy', category: 'Respiratory Care', unit_price: 250 },
  { name: 'Sterile Wound Dressing & Suturing Care', category: 'Procedure', unit_price: 350 },
  { name: '12-Lead ECG Recording', category: 'Diagnostics', unit_price: 400 },
  { name: 'Daycare Observation Bed (Per Session)', category: 'Daycare', unit_price: 800 }
];

export default function NursePortal({ activeHospital: propHospital }) {
  const { user, activeHospital: authHospital } = useAuth();
  const activeHospital = propHospital || authHospital || 'hosp-1';

  const [activeTab, setActiveTab] = useState('create_bill'); // 'create_bill' | 'bills_register'

  // Patient search & OPD quick list
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  // Treatments & itemized bill builder
  const [billItems, setBillItems] = useState([
    { name: 'Vitals & Triage Monitoring', category: 'Nursing Care', qty: 1, unit_price: 150 }
  ]);
  const [customItem, setCustomItem] = useState({ name: '', category: 'Treatment', qty: 1, unit_price: 200 });
  const [nursingNotes, setNursingNotes] = useState('');
  const [discount, setDiscount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastGeneratedBill, setLastGeneratedBill] = useState(null);

  // Bills Register
  const [bills, setBills] = useState([]);
  const [isLoadingBills, setIsLoadingBills] = useState(false);
  const [receiptBill, setReceiptBill] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, [activeHospital]);

  const loadInitialData = async () => {
    try {
      const [apts, patients, billList] = await Promise.all([
        apiAppointments.list({ hospital_id: activeHospital }),
        apiPatients.search(''),
        apiBilling.getBills({ hospital_id: activeHospital })
      ]);
      setAppointments(apts || []);
      setSearchResults(patients || []);
      setBills(billList || []);
      if (!selectedPatient && patients?.length > 0) {
        setSelectedPatient(patients[0]);
      }
    } catch (err) {
      console.error('Failed to load Nurse portal data:', err);
    }
  };

  const loadBills = async () => {
    try {
      setIsLoadingBills(true);
      const data = await apiBilling.getBills({ hospital_id: activeHospital });
      setBills(data || []);
    } catch (err) {
      console.error('Failed to load bills:', err);
    } finally {
      setIsLoadingBills(false);
    }
  };

  const handleSearchPatient = async (e) => {
    e.preventDefault();
    try {
      const data = await apiPatients.search(searchQuery);
      setSearchResults(data || []);
      if (data?.length === 1) {
        setSelectedPatient(data[0]);
        setSelectedAppointmentId(null);
      }
    } catch (err) {
      alert('Patient search failed: ' + err.message);
    }
  };

  const addCatalogTreatment = (treatment) => {
    setBillItems(prev => {
      const idx = prev.findIndex(item => item.name === treatment.name);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { ...treatment, qty: 1 }];
    });
  };

  const addCustomTreatment = (e) => {
    e.preventDefault();
    if (!customItem.name.trim()) return;
    setBillItems(prev => [
      ...prev,
      {
        name: customItem.name.trim(),
        category: customItem.category,
        qty: Math.max(1, Number(customItem.qty) || 1),
        unit_price: Math.max(0, Number(customItem.unit_price) || 0)
      }
    ]);
    setCustomItem({ name: '', category: 'Treatment', qty: 1, unit_price: 200 });
  };

  const updateItemField = (index, field, val) => {
    setBillItems(prev => prev.map((item, i) => (
      i === index ? { ...item, [field]: Math.max(0, Number(val) || 0) } : item
    )));
  };

  const removeItem = (index) => {
    setBillItems(prev => prev.filter((_, i) => i !== index));
  };

  const subtotal = billItems.reduce((sum, item) => sum + ((Number(item.qty) || 1) * (Number(item.unit_price) || 0)), 0);
  const safeDiscount = Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const grandTotal = Math.max(0, subtotal - safeDiscount);

  const handleGenerateBill = async ({ collectImmediately = false, paymentMethod = null }) => {
    if (!selectedPatient) {
      alert('Please select a patient first.');
      return;
    }
    if (billItems.length === 0) {
      alert('Please add at least one treatment or nursing service.');
      return;
    }

    try {
      setIsSubmitting(true);
      const created = await apiBilling.createBill({
        uhid: selectedPatient.uhid,
        hospital_id: activeHospital,
        nurse_id: user?.id || 'user-nurse-1',
        appointment_id: selectedAppointmentId,
        items: billItems,
        nursing_notes: nursingNotes,
        discount: safeDiscount,
        collect_immediately: collectImmediately,
        payment_method: paymentMethod
      });
      setLastGeneratedBill(created);
      setNursingNotes('');
      setDiscount(0);
      await loadBills();
    } catch (err) {
      alert('Failed to generate bill: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWardCollect = async (billId, method) => {
    try {
      await apiBilling.markPaid(billId, method, user?.id || 'user-nurse-1');
      await loadBills();
    } catch (err) {
      alert('Failed to update payment status: ' + err.message);
    }
  };

  const pendingBillsCount = bills.filter(b => b.status === 'Pending').length;
  const collectedTodayTotal = bills
    .filter(b => b.status === 'Paid')
    .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

  return (
    <div className="portal-wrapper">
      {/* Header Banner */}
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
            <HeartHandshake size={28} color="#e11d48" />
            Nurse & Assistant Treatment Billing Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {user?.name || 'Sister Meera Nair'} • Push treatments performed & generate instant bills (no receptionist queue!)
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
            onClick={() => setActiveTab('create_bill')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'create_bill' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'create_bill' ? '#ffffff' : 'transparent',
              color: activeTab === 'create_bill' ? '#e11d48' : 'var(--text-main)',
              boxShadow: activeTab === 'create_bill' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Push Treatment & Generate Bill
          </button>
          <button
            onClick={() => {
              setActiveTab('bills_register');
              loadBills();
            }}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'bills_register' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'bills_register' ? '#ffffff' : 'transparent',
              color: activeTab === 'bills_register' ? '#e11d48' : 'var(--text-main)',
              boxShadow: activeTab === 'bills_register' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Ward Billing Register ({bills.length})
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <span className="stat-label">Today's OPD Queue</span>
          <span className="stat-value" style={{ color: 'var(--primary)' }}>{appointments.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Bills Issued</span>
          <span className="stat-value">{bills.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Awaiting Patient UPI/Card</span>
          <span className="stat-value" style={{ color: '#d97706' }}>{pendingBillsCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Settled Revenue</span>
          <span className="stat-value" style={{ color: 'var(--success)' }}>₹{collectedTodayTotal.toFixed(0)}</span>
        </div>
      </div>

      {activeTab === 'create_bill' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.35fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* LEFT: Patient Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-header">
                <h3 style={{ fontSize: '1.05rem', margin: 0 }}>1. Select Patient (Skip Reception Queue)</h3>
              </div>

              <form onSubmit={handleSearchPatient} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <input
                  type="text"
                  placeholder="Search UHID, Name, or Phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  <Search size={15} /> Find
                </button>
              </form>

              {appointments.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    Active Hospital OPD Patients
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {appointments.slice(0, 5).map(apt => {
                      const isActive = selectedPatient?.uhid === apt.uhid;
                      return (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => {
                            setSelectedPatient({
                              uhid: apt.uhid,
                              full_name: apt.patient_name,
                              gender: apt.gender,
                              age: apt.age,
                              phone: apt.patient_phone
                            });
                            setSelectedAppointmentId(apt.id);
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '0.6rem 0.85rem',
                            borderRadius: '8px',
                            border: isActive ? '2px solid #e11d48' : '1px solid var(--border)',
                            background: isActive ? '#fff1f2' : 'var(--bg-subtle)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{apt.patient_name}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                              {apt.token_number} • {apt.uhid}
                            </div>
                          </div>
                          <span className="badge badge-subtle">{apt.status}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  All Matching Citizens
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '220px', overflowY: 'auto' }}>
                  {searchResults.map(p => {
                    const isActive = selectedPatient?.uhid === p.uhid;
                    return (
                      <button
                        key={p.uhid}
                        type="button"
                        onClick={() => {
                          setSelectedPatient(p);
                          setSelectedAppointmentId(null);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '0.55rem 0.8rem',
                          borderRadius: '8px',
                          border: isActive ? '2px solid #e11d48' : '1px solid var(--border)',
                          background: isActive ? '#fff1f2' : '#ffffff',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '0.86rem' }}>{p.full_name}</strong>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            {p.uhid}
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {p.gender}, {p.age}y
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {lastGeneratedBill && (
              <div className="card" style={{ border: '2px solid #10b981', background: '#ecfdf5' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#065f46', fontWeight: 800, marginBottom: '0.4rem' }}>
                  <CheckCircle2 size={18} />
                  Bill {lastGeneratedBill.bill_number} Pushed!
                </div>
                <p style={{ fontSize: '0.82rem', color: '#047857', margin: '0 0 0.75rem 0' }}>
                  Patient <strong>{lastGeneratedBill.patient_name}</strong> ({lastGeneratedBill.uhid}) can now view & pay ₹{Number(lastGeneratedBill.total_amount).toFixed(2)} via UPI/Card in the Patient Portal.
                </p>
                <button onClick={() => setReceiptBill(lastGeneratedBill)} className="btn btn-secondary btn-sm">
                  <Printer size={14} /> View / Print Bill
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: Treatments Performed & Itemized Bill Generator */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 style={{ fontSize: '1.1rem', margin: 0 }}>2. Push Treatments Done & Generate Bill</h3>
                {selectedPatient && (
                  <div style={{ fontSize: '0.82rem', color: '#e11d48', fontWeight: 700, marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <UserCheck size={14} />
                    Active Patient: {selectedPatient.full_name} ({selectedPatient.uhid})
                  </div>
                )}
              </div>
            </div>

            {/* Quick Nursing & Treatment Catalog */}
            <div style={{ marginBottom: '1.15rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Quick-Add Treatments Performed (Click to Add)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {TREATMENT_CATALOG.map(t => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => addCatalogTreatment(t)}
                    style={{
                      padding: '0.4rem 0.7rem',
                      borderRadius: '9999px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      color: '#0f172a',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <Plus size={12} color="#e11d48" />
                    {t.name} <span style={{ color: '#0891b2' }}>₹{t.unit_price}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Treatment Item Row */}
            <form onSubmit={addCustomTreatment} style={{
              display: 'grid',
              gridTemplateColumns: '1.8fr 1fr 0.7fr 0.9fr auto',
              gap: '0.5rem',
              marginBottom: '1rem',
              padding: '0.75rem',
              background: 'var(--bg-subtle)',
              borderRadius: '8px',
              border: '1px solid var(--border)'
            }}>
              <input
                type="text"
                placeholder="Custom procedure / dressing / kit..."
                value={customItem.name}
                onChange={(e) => setCustomItem({ ...customItem, name: e.target.value })}
              />
              <select
                value={customItem.category}
                onChange={(e) => setCustomItem({ ...customItem, category: e.target.value })}
              >
                <option value="Treatment">Treatment</option>
                <option value="Nursing Care">Nursing Care</option>
                <option value="Procedure">Procedure</option>
                <option value="Consumables">Consumables</option>
              </select>
              <input
                type="number"
                min="1"
                value={customItem.qty}
                onChange={(e) => setCustomItem({ ...customItem, qty: e.target.value })}
                title="Quantity"
              />
              <input
                type="number"
                min="0"
                value={customItem.unit_price}
                onChange={(e) => setCustomItem({ ...customItem, unit_price: e.target.value })}
                title="Rate (₹)"
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                <Plus size={15} /> Add
              </button>
            </form>

            {/* Bill Items Table */}
            <div className="table-container" style={{ marginBottom: '1rem' }}>
              <table>
                <thead>
                  <tr>
                    <th>Treatment / Service</th>
                    <th style={{ width: '80px' }}>Qty</th>
                    <th style={{ width: '105px' }}>Rate (₹)</th>
                    <th style={{ textAlign: 'right' }}>Total (₹)</th>
                    <th style={{ width: '44px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {billItems.length > 0 ? billItems.map((item, idx) => (
                    <tr key={`${item.name}-${idx}`}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{item.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.category}</div>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateItemField(idx, 'qty', e.target.value)}
                          style={{ padding: '0.3rem 0.45rem', fontSize: '0.84rem' }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          value={item.unit_price}
                          onChange={(e) => updateItemField(idx, 'unit_price', e.target.value)}
                          style={{ padding: '0.3rem 0.45rem', fontSize: '0.84rem' }}
                        />
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        ₹{((Number(item.qty) || 1) * (Number(item.unit_price) || 0)).toFixed(2)}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          style={{ color: 'var(--danger)', padding: '0.2rem' }}
                          title="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem' }}>
                        Add treatments above to generate an itemized bill.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Nursing Notes & Discount */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
                  Treatment / Nursing Summary Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Vitals stable, IV drip completed, patient advised rest..."
                  value={nursingNotes}
                  onChange={(e) => setNursingNotes(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
                  Scheme / Discount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </div>
            </div>

            {/* Totals & Push Actions */}
            <div style={{
              padding: '1rem',
              background: '#f8fafc',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Subtotal ₹{subtotal.toFixed(2)} {safeDiscount > 0 ? `- Discount ₹${safeDiscount.toFixed(2)}` : ''}
                </div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>
                  Net Payable: ₹{grandTotal.toFixed(2)}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={isSubmitting || !selectedPatient || billItems.length === 0}
                  onClick={() => handleGenerateBill({ collectImmediately: false })}
                  className="btn btn-primary"
                  style={{ background: '#e11d48', borderColor: '#e11d48' }}
                >
                  <Send size={15} />
                  {isSubmitting ? 'Generating...' : 'Push Bill to Patient Portal (UPI / Card)'}
                </button>
                <button
                  type="button"
                  disabled={isSubmitting || !selectedPatient || billItems.length === 0}
                  onClick={() => handleGenerateBill({ collectImmediately: true, paymentMethod: 'Ward UPI / Card' })}
                  className="btn btn-secondary"
                >
                  <CreditCard size={15} /> Collect at Ward Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WARD BILLING REGISTER */}
      {activeTab === 'bills_register' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Nurse Station Bills & Instant Settlement Register</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                Real-time sync with Patient Health Locker Razorpay UPI / Card checkout
              </p>
            </div>
            <button onClick={loadBills} className="btn btn-secondary btn-sm">
              {isLoadingBills ? 'Refreshing...' : 'Refresh Register'}
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Bill #</th>
                  <th>Patient & UHID</th>
                  <th>Treatments Pushed</th>
                  <th>Amount</th>
                  <th>Status & Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bills.length > 0 ? bills.map(bill => (
                  <tr key={bill.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{bill.bill_number}</td>
                    <td>
                      <strong>{bill.patient_name}</strong>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {bill.uhid}
                      </div>
                    </td>
                    <td style={{ maxWidth: '280px', fontSize: '0.82rem' }}>{bill.treatments_summary}</td>
                    <td style={{ fontWeight: 800 }}>₹{Number(bill.total_amount).toFixed(2)}</td>
                    <td>
                      {bill.status === 'Paid' ? (
                        <div>
                          <span className="badge badge-success">
                            <CheckCircle2 size={12} /> Paid
                          </span>
                          <div style={{ fontSize: '0.72rem', color: '#047857', marginTop: '0.2rem' }}>
                            {bill.payment_method}
                          </div>
                        </div>
                      ) : (
                        <span className="badge badge-warning">
                          <Clock size={12} /> Pending (Patient Portal)
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => setReceiptBill(bill)}
                          className="btn btn-secondary btn-sm"
                        >
                          <Receipt size={14} /> Receipt
                        </button>
                        {bill.status !== 'Paid' && (
                          <button
                            onClick={() => handleWardCollect(bill.id, 'Ward UPI')}
                            className="btn btn-primary btn-sm"
                          >
                            <Smartphone size={14} /> Mark UPI Paid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No bills generated yet at this hospital.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {receiptBill && (
        <BillReceiptModal bill={receiptBill} onClose={() => setReceiptBill(null)} />
      )}
    </div>
  );
}
