import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  Search, 
  CheckCircle, 
  AlertTriangle, 
  DollarSign, 
  Package, 
  Plus, 
  FileText,
  Clock
} from 'lucide-react';
import { apiPharmacy, apiPatients } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import PrescriptionModal from '../components/PrescriptionModal';

export default function PharmacyPortal({ activeHospital: propHospital }) {
  const { activeHospital: authHospital } = useAuth();
  const activeHospital = propHospital || authHospital || 'hosp-1';

  const [activeTab, setActiveTab] = useState('prescriptions'); // 'prescriptions', 'inventory', 'add_stock'

  // Prescriptions state
  const [searchUhid, setSearchUhid] = useState('91-7890-3412-5678');
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoadingRx, setIsLoadingRx] = useState(false);

  // Selected prescription to dispense
  const [selectedRx, setSelectedRx] = useState(null);
  const [isDispensing, setIsDispensing] = useState(false);
  const [dispenseSuccess, setDispenseSuccess] = useState(null);

  // Inventory state
  const [inventory, setInventory] = useState([]);
  const [isLoadingInventory, setIsLoadingInventory] = useState(false);

  // Add stock form
  const [newStock, setNewStock] = useState({
    medicine_name: '',
    generic_name: '',
    batch_number: '',
    dosage_form: 'Tablet',
    strength: '500mg',
    quantity_in_stock: 200,
    unit_price: 15.0,
    expiry_date: '2028-06-30',
    manufacturer: 'Cipla Limited'
  });

  useEffect(() => {
    loadPrescriptions();
    loadInventory();
  }, [activeHospital]);

  const loadPrescriptions = async (uhid = '') => {
    try {
      setIsLoadingRx(true);
      const data = await apiPharmacy.getPrescriptions({ uhid });
      setPrescriptions(data);
    } catch (err) {
      console.error('Failed to load prescriptions:', err);
    } finally {
      setIsLoadingRx(false);
    }
  };

  const loadInventory = async () => {
    try {
      setIsLoadingInventory(true);
      const data = await apiPharmacy.getInventory(activeHospital);
      setInventory(data);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setIsLoadingInventory(false);
    }
  };

  const handleSearchByUhid = (e) => {
    e.preventDefault();
    loadPrescriptions(searchUhid.trim());
  };

  const handleDispense = async (rx) => {
    try {
      setIsDispensing(true);
      // Map prescription items to inventory items if found
      const itemsToDispense = rx.items.map(item => {
        const invMatch = inventory.find(inv => inv.medicine_name.toLowerCase().includes(item.medicine_name.toLowerCase().split(' ')[0]));
        return {
          item_id: item.id,
          quantity_dispensed: item.quantity_prescribed,
          inventory_id: invMatch ? invMatch.id : null
        };
      });

      const res = await apiPharmacy.dispense({
        prescription_id: rx.id,
        uhid: rx.uhid,
        hospital_id: activeHospital,
        pharmacist_id: 'user-pharma-1',
        items_dispensed: itemsToDispense,
        payment_mode: 'Cash / Free Scheme'
      });

      setDispenseSuccess(res);
      loadPrescriptions(searchUhid);
      loadInventory();
      setTimeout(() => setDispenseSuccess(null), 3000);
    } catch (err) {
      alert('Dispense failed: ' + err.message);
    } finally {
      setIsDispensing(false);
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/pharmacy/inventory/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newStock, hospital_id: activeHospital })
      });
      if (!res.ok) throw new Error('Failed to add stock');
      alert('Stock successfully added!');
      loadInventory();
      setActiveTab('inventory');
      setNewStock({
        medicine_name: '',
        generic_name: '',
        batch_number: '',
        dosage_form: 'Tablet',
        strength: '500mg',
        quantity_in_stock: 200,
        unit_price: 15.0,
        expiry_date: '2028-06-30',
        manufacturer: 'Cipla Limited'
      });
    } catch (err) {
      alert(err.message);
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
            <span style={{ color: 'var(--warning)' }}>💊</span>
            Hospital Medical Store & Pharmacy
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Fetch Prescriptions by Patient UHID • Paperless Medicine Dispensation • Live Drug Inventory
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
            onClick={() => setActiveTab('prescriptions')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'prescriptions' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'prescriptions' ? '#ffffff' : 'transparent',
              color: activeTab === 'prescriptions' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'prescriptions' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Prescriptions to Dispense ({prescriptions.length})
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'inventory' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'inventory' ? '#ffffff' : 'transparent',
              color: activeTab === 'inventory' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'inventory' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Live Inventory ({inventory.length} drugs)
          </button>
          <button
            onClick={() => setActiveTab('add_stock')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'add_stock' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'add_stock' ? '#ffffff' : 'transparent',
              color: activeTab === 'add_stock' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'add_stock' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            + Add Stock Batch
          </button>
        </div>
      </div>

      {dispenseSuccess && (
        <div style={{
          marginBottom: '1rem',
          padding: '1rem',
          background: '#ecfdf5',
          border: '1px solid #a7f3d0',
          borderRadius: '8px',
          color: '#065f46',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <CheckCircle size={18} />
          <span>Medicines successfully dispensed! Digital receipt logged and stock updated.</span>
        </div>
      )}

      {/* TAB 1: PRESCRIPTIONS DISPENSING */}
      {activeTab === 'prescriptions' && (
        <div>
          {/* UHID Search Bar */}
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <form onSubmit={handleSearchByUhid} style={{ display: 'flex', gap: '0.75rem' }}>
              <input
                type="text"
                placeholder="Enter Patient UHID (e.g. 91-7890-3412-5678 or leave blank for all)..."
                value={searchUhid}
                onChange={(e) => setSearchUhid(e.target.value)}
                style={{ flex: 1, fontFamily: 'monospace', fontWeight: 700 }}
              />
              <button type="submit" disabled={isLoadingRx} className="btn btn-primary">
                <Search size={16} />
                {isLoadingRx ? 'Fetching...' : 'Fetch Prescriptions'}
              </button>
              {searchUhid && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchUhid('');
                    loadPrescriptions('');
                  }}
                  className="btn btn-secondary"
                >
                  Clear Filter
                </button>
              )}
            </form>
          </div>

          {/* Prescriptions List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {prescriptions.length > 0 ? (
              prescriptions.map(rx => (
                <div key={rx.id} className="card" style={{ borderLeft: rx.status === 'Dispensed' ? '4px solid var(--success)' : '4px solid var(--warning)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{rx.patient_name}</h3>
                        <span className="badge badge-primary" style={{ fontFamily: 'monospace' }}>
                          UHID: {rx.uhid}
                        </span>
                        <span className={`badge ${rx.status === 'Dispensed' ? 'badge-success' : 'badge-warning'}`}>
                          {rx.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Prescribing Doctor: <strong>{rx.doctor_name}</strong> ({rx.specialization}) • Hospital: {rx.hospital_name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                        Date: {new Date(rx.prescription_date).toLocaleString('en-IN')} • Rx Ref: {rx.id}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => setSelectedRx(rx)}
                        className="btn btn-secondary btn-sm"
                      >
                        <FileText size={14} /> Full Rx
                      </button>
                      {rx.status !== 'Dispensed' && (
                        <button
                          onClick={() => handleDispense(rx)}
                          disabled={isDispensing}
                          className="btn btn-primary btn-sm"
                          style={{ background: 'var(--warning)', borderColor: 'var(--warning)', color: '#000000', fontWeight: 700 }}
                        >
                          <CheckCircle size={15} />
                          {isDispensing ? 'Dispensing...' : 'Dispense All Medicines'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Medicines Table */}
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Medicine & Form</th>
                          <th>Dosage Strength</th>
                          <th>Frequency</th>
                          <th>Timing</th>
                          <th>Prescribed Qty</th>
                          <th>Dispensed Qty</th>
                          <th>Item Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rx.items && rx.items.map((item, idx) => (
                          <tr key={item.id || idx}>
                            <td>
                              <strong>{item.medicine_name}</strong>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.dosage_form}</div>
                            </td>
                            <td>{item.dosage_strength || '-'}</td>
                            <td>
                              <span className="badge badge-primary">{item.frequency}</span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{item.timing}</td>
                            <td>{item.quantity_prescribed} units ({item.duration_days} days)</td>
                            <td>{item.quantity_dispensed} units</td>
                            <td>
                              <span className={`badge ${item.dispense_status === 'Dispensed' ? 'badge-success' : 'badge-warning'}`}>
                                {item.dispense_status || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {rx.diet_instructions && (
                    <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <strong>Doctor's Advice:</strong> {rx.diet_instructions} • {rx.general_advice}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                No active prescriptions found matching your search. Try searching <strong>91-7890-3412-5678</strong> or write a new prescription in Doctor Portal!
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: LIVE INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>Hospital Drug Inventory & Expiry Tracker</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Real-time stock counts, batch numbers, unit prices, and replenishment alerts
              </p>
            </div>
            <button onClick={() => setActiveTab('add_stock')} className="btn btn-primary btn-sm">
              <Plus size={14} /> Add Stock Batch
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Brand / Drug Name</th>
                  <th>Generic Name</th>
                  <th>Batch #</th>
                  <th>Form & Strength</th>
                  <th>Quantity in Stock</th>
                  <th>Unit MRP</th>
                  <th>Expiry Date</th>
                  <th>Stock Health</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => {
                  const isLow = item.quantity_in_stock <= (item.reorder_level || 50);
                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.medicine_name}</strong>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.manufacturer}</div>
                      </td>
                      <td>{item.generic_name}</td>
                      <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{item.batch_number}</td>
                      <td>{item.dosage_form} • {item.strength}</td>
                      <td>
                        <strong style={{ fontSize: '1rem', color: isLow ? '#dc2626' : 'var(--text-main)' }}>
                          {item.quantity_in_stock}
                        </strong>
                      </td>
                      <td>₹{item.unit_price ? item.unit_price.toFixed(2) : '10.00'}</td>
                      <td>{item.expiry_date}</td>
                      <td>
                        {isLow ? (
                          <span className="badge badge-danger">
                            <AlertTriangle size={12} /> Low Stock (Reorder)
                          </span>
                        ) : (
                          <span className="badge badge-success">
                            <CheckCircle size={12} /> Adequate
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ADD STOCK BATCH */}
      {activeTab === 'add_stock' && (
        <div style={{ maxWidth: '750px', margin: '0 auto' }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>Add New Medicine Stock Batch</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Record new incoming drug consignments into hospital inventory
                </p>
              </div>
            </div>

            <form onSubmit={handleAddStock}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Medicine Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Paracetamol 650"
                    value={newStock.medicine_name}
                    onChange={(e) => setNewStock({ ...newStock, medicine_name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Generic Molecule Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Paracetamol"
                    value={newStock.generic_name}
                    onChange={(e) => setNewStock({ ...newStock, generic_name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Batch Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BATCH-2026-X1"
                    value={newStock.batch_number}
                    onChange={(e) => setNewStock({ ...newStock, batch_number: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Dosage Strength
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 650mg"
                    value={newStock.strength}
                    onChange={(e) => setNewStock({ ...newStock, strength: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Dosage Form
                  </label>
                  <select
                    value={newStock.dosage_form}
                    onChange={(e) => setNewStock({ ...newStock, dosage_form: e.target.value })}
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Injection">Injection</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Quantity Units *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newStock.quantity_in_stock}
                    onChange={(e) => setNewStock({ ...newStock, quantity_in_stock: parseInt(e.target.value) || 100 })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Unit MRP (₹)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newStock.unit_price}
                    onChange={(e) => setNewStock({ ...newStock, unit_price: parseFloat(e.target.value) || 10.0 })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={newStock.expiry_date}
                    onChange={(e) => setNewStock({ ...newStock, expiry_date: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  <Package size={16} /> Save Stock to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prescription Modal */}
      {selectedRx && (
        <PrescriptionModal
          prescription={selectedRx}
          onClose={() => setSelectedRx(null)}
        />
      )}
    </div>
  );
}
