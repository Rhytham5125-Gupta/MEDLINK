import React, { useState, useEffect } from 'react';
import { 
  FlaskConical, 
  Search, 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  FileText, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Clock 
} from 'lucide-react';
import { apiLab, apiPatients } from '../utils/api';
import LabReportModal from '../components/LabReportModal';
import { useAuth } from '../context/AuthContext';

const DEFAULT_CBC_PARAMS = [
  { name: 'Hemoglobin (Hb)', value: '14.2', unit: 'g/dL', normal_range: '13.0 - 17.0', flag: 'Normal' },
  { name: 'Total Leukocyte Count (TLC)', value: '11,400', unit: '/mcL', normal_range: '4,000 - 11,000', flag: 'High (Leukocytosis)' },
  { name: 'Platelet Count', value: '2,20,000', unit: '/mcL', normal_range: '1,50,000 - 4,50,000', flag: 'Normal' },
  { name: 'Neutrophils', value: '76', unit: '%', normal_range: '40 - 70', flag: 'High' },
  { name: 'Lymphocytes', value: '19', unit: '%', normal_range: '20 - 40', flag: 'Low' },
  { name: 'Serum Creatinine', value: '0.9', unit: 'mg/dL', normal_range: '0.7 - 1.3', flag: 'Normal' },
  { name: 'Fasting Blood Glucose', value: '105', unit: 'mg/dL', normal_range: '70 - 100', flag: 'High (Impaired Fasting)' }
];

export default function LaboratoryPortal({ activeHospital: propHospital }) {
  const { user, activeHospital: authHospital } = useAuth();
  const activeHospital = propHospital || authHospital || 'hosp-1';

  const [activeTab, setActiveTab] = useState('uhid_search'); // 'uhid_search', 'all_orders', 'upload_form'

  // UHID Search
  const [searchUhid, setSearchUhid] = useState('91-4521-8890-1234');
  const [patientOrders, setPatientOrders] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // All Lab Orders
  const [allOrders, setAllOrders] = useState([]);
  const [isLoadingAll, setIsLoadingAll] = useState(false);

  // Active Order for Upload
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reportTitle, setReportTitle] = useState('Diagnostic Test Findings & Automated Profile');
  const [findingsSummary, setFindingsSummary] = useState('Test findings evaluated on automated analyzer. Mild leukocytosis observed.');
  const [parameters, setParameters] = useState(DEFAULT_CBC_PARAMS);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // View Report Modal
  const [viewingReport, setViewingReport] = useState(null);

  useEffect(() => {
    loadAllOrders();
    handleSearchUhid();
  }, [activeHospital]);

  const loadAllOrders = async () => {
    try {
      setIsLoadingAll(true);
      const orders = await apiLab.getOrders({ hospital_id: activeHospital });
      setAllOrders(orders);
    } catch (err) {
      console.error('Failed to load lab orders:', err);
    } finally {
      setIsLoadingAll(false);
    }
  };

  const handleSearchUhid = async (e) => {
    if (e) e.preventDefault();
    if (!searchUhid.trim()) return;
    try {
      setIsSearching(true);
      const orders = await apiLab.getOrders({ uhid: searchUhid.trim() });
      setPatientOrders(orders);
    } catch (err) {
      alert('Search failed: ' + err.message);
    } finally {
      setIsSearching(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus, sampleType = 'Blood') => {
    try {
      await apiLab.updateStatus(orderId, newStatus, sampleType);
      handleSearchUhid();
      loadAllOrders();
    } catch (err) {
      alert('Status update failed: ' + err.message);
    }
  };

  const startUploadForOrder = (order) => {
    setSelectedOrder(order);
    setReportTitle(`${order.test_name} Diagnostic Profile`);
    setFindingsSummary(`Specimen analysis completed for ${order.test_name}. Vitals and parameters verified.`);
    setActiveTab('upload_form');
  };

  const handleParameterChange = (index, field, value) => {
    const updated = [...parameters];
    updated[index][field] = value;
    // Auto flag check if numeric
    if (field === 'value' && updated[index].normal_range) {
      const parts = updated[index].normal_range.split('-').map(p => parseFloat(p.trim()));
      const numVal = parseFloat(value);
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(numVal)) {
        if (numVal < parts[0]) updated[index].flag = 'Low';
        else if (numVal > parts[1]) updated[index].flag = 'High';
        else updated[index].flag = 'Normal';
      }
    }
    setParameters(updated);
  };

  const addParameter = () => {
    setParameters([
      ...parameters,
      { name: '', value: '', unit: '', normal_range: '', flag: 'Normal' }
    ]);
  };

  const removeParameter = (index) => {
    setParameters(parameters.filter((_, i) => i !== index));
  };

  const handlePublishReport = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('lab_order_id', selectedOrder.id);
      formData.append('uhid', selectedOrder.uhid);
      formData.append('technician_id', user?.id || 'user-lab-1');
      formData.append('report_title', reportTitle);
      formData.append('findings_summary', findingsSummary);
      formData.append('parameters_json', JSON.stringify(parameters));
      formData.append('verified_by', user?.name || 'Dr. Vikram Rao, MD (Pathology)');
      if (selectedFile) {
        formData.append('attachment', selectedFile);
      }

      await apiLab.uploadReport(formData);
      setUploadSuccess(true);
      loadAllOrders();
      handleSearchUhid();

      setTimeout(() => {
        setUploadSuccess(false);
        setActiveTab('uhid_search');
      }, 1500);
    } catch (err) {
      alert('Failed to publish report: ' + err.message);
    } finally {
      setIsUploading(false);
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
            <span style={{ color: 'var(--primary)' }}>🔬</span>
            Diagnostic Laboratory & Pathology Portal
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Enter Patient UHID • Fetch Doctor Test Orders • Upload Reports • Instant Online Doctor Sync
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
            onClick={() => setActiveTab('uhid_search')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'uhid_search' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'uhid_search' ? '#ffffff' : 'transparent',
              color: activeTab === 'uhid_search' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'uhid_search' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Search by Patient UHID
          </button>
          <button
            onClick={() => setActiveTab('all_orders')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: activeTab === 'all_orders' ? 700 : 500,
              fontSize: '0.85rem',
              background: activeTab === 'all_orders' ? '#ffffff' : 'transparent',
              color: activeTab === 'all_orders' ? 'var(--primary)' : 'var(--text-main)',
              boxShadow: activeTab === 'all_orders' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            All Hospital Lab Orders ({allOrders.length})
          </button>
          {selectedOrder && (
            <button
              onClick={() => setActiveTab('upload_form')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-sm)',
                fontWeight: activeTab === 'upload_form' ? 700 : 500,
                fontSize: '0.85rem',
                background: activeTab === 'upload_form' ? '#ffffff' : 'transparent',
                color: activeTab === 'upload_form' ? 'var(--primary)' : 'var(--text-main)',
                boxShadow: activeTab === 'upload_form' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              Upload Report: {selectedOrder.test_name}
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: SEARCH BY UNIQUE ID (UHID) */}
      {activeTab === 'uhid_search' && (
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Search size={18} color="var(--primary)" />
                  Look Up Patient Tests by Unique ID (UHID)
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Type the patient's 14-digit UHID to instantly pull all diagnostic tests prescribed by doctors across India
                </p>
              </div>
            </div>

            <form onSubmit={handleSearchUhid} style={{ display: 'flex', gap: '0.75rem' }}>
              <input
                type="text"
                placeholder="Type Patient Unique Health ID (e.g. 91-4521-8890-1234)..."
                value={searchUhid}
                onChange={(e) => setSearchUhid(e.target.value)}
                style={{ flex: 1, fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem' }}
              />
              <button type="submit" disabled={isSearching} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
                <Search size={18} />
                {isSearching ? 'Fetching Orders...' : 'Fetch Tests for this UHID'}
              </button>
            </form>
          </div>

          {/* Results Table for this Patient */}
          <div className="card">
            <div className="card-header">
              <h3 style={{ fontSize: '1.1rem' }}>Prescribed Tests for UHID: {searchUhid}</h3>
              <span className="badge badge-primary">{patientOrders.length} Tests Found</span>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Order Ref #</th>
                    <th>Prescribed Test</th>
                    <th>Referring Doctor</th>
                    <th>Sample Status</th>
                    <th>Report Status</th>
                    <th>Doctor Online Remarks</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patientOrders.length > 0 ? (
                    patientOrders.map(order => (
                      <tr key={order.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{order.id}</td>
                        <td>
                          <strong>{order.test_name}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            Category: {order.test_category} • Indication: {order.clinical_indication || 'Clinical assessment'}
                          </div>
                        </td>
                        <td>
                          <strong>{order.doctor_name}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{order.specialization}</div>
                        </td>
                        <td>
                          {order.status === 'Prescribed' ? (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'Sample Collected', 'Blood (EDTA)')}
                              className="btn btn-secondary btn-sm"
                            >
                              Collect Sample
                            </button>
                          ) : (
                            <span className="badge badge-success">
                              <CheckCircle size={11} /> Sample Collected
                            </span>
                          )}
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
                              ✓ "{order.doctor_remarks.substring(0, 30)}..."
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Pending online review
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            {order.status === 'Report Ready' || order.status === 'Reviewed by Doctor' ? (
                              <button
                                onClick={() => setViewingReport(order)}
                                className="btn btn-secondary btn-sm"
                              >
                                View Report
                              </button>
                            ) : (
                              <button
                                onClick={() => startUploadForOrder(order)}
                                className="btn btn-primary btn-sm"
                              >
                                <Upload size={14} /> Upload Report
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No lab orders found for this UHID. Try searching: <strong>91-4521-8890-1234</strong>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALL HOSPITAL ORDERS */}
      {activeTab === 'all_orders' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>Hospital Diagnostic Worklist</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                All pending, processing, and completed tests across all hospital departments
              </p>
            </div>
            <button onClick={loadAllOrders} className="btn btn-secondary btn-sm">
              Refresh Worklist
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Patient UHID & Name</th>
                  <th>Test Name</th>
                  <th>Doctor</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allOrders.map(order => (
                  <tr key={order.id}>
                    <td style={{ fontFamily: 'monospace' }}>{order.id}</td>
                    <td>
                      <strong>{order.patient_name}</strong>
                      <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--primary)' }}>
                        {order.uhid}
                      </div>
                    </td>
                    <td>
                      <strong>{order.test_name}</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{order.test_category}</div>
                    </td>
                    <td>{order.doctor_name}</td>
                    <td>
                      <span className={`badge ${
                        order.status === 'Report Ready' ? 'badge-success' :
                        order.status === 'Testing In-Progress' ? 'badge-warning' : 'badge-subtle'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      {order.status === 'Report Ready' || order.status === 'Reviewed by Doctor' ? (
                        <button
                          onClick={() => setViewingReport(order)}
                          className="btn btn-secondary btn-sm"
                        >
                          View Report
                        </button>
                      ) : (
                        <button
                          onClick={() => startUploadForOrder(order)}
                          className="btn btn-primary btn-sm"
                        >
                          <Upload size={14} /> Upload Report
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: UPLOAD REPORT FORM */}
      {activeTab === 'upload_form' && selectedOrder && (
        <div style={{ maxWidth: '850px', margin: '0 auto' }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Upload size={20} color="var(--primary)" />
                  Upload & Publish Diagnostic Report for Order #{selectedOrder.id}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Patient: <strong>{selectedOrder.patient_name}</strong> • UHID: <strong style={{ fontFamily: 'monospace' }}>{selectedOrder.uhid}</strong>
                </p>
              </div>
            </div>

            <form onSubmit={handlePublishReport}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  Report Title *
                </label>
                <input
                  type="text"
                  required
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  style={{ fontWeight: 700 }}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  Pathologist Summary & Clinical Impression
                </label>
                <textarea
                  rows="2"
                  value={findingsSummary}
                  onChange={(e) => setFindingsSummary(e.target.value)}
                ></textarea>
              </div>

              {/* Parameter Entry Table */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontSize: '0.95rem', margin: 0 }}>Diagnostic Parameters (Values & Reference Ranges)</h4>
                  <button type="button" onClick={addParameter} className="btn btn-secondary btn-sm">
                    <Plus size={14} /> Add Parameter
                  </button>
                </div>

                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Parameter Name</th>
                        <th>Observed Value</th>
                        <th>Unit</th>
                        <th>Reference Range</th>
                        <th>Auto Flag</th>
                        <th>Del</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parameters.map((param, idx) => (
                        <tr key={idx}>
                          <td>
                            <input
                              type="text"
                              value={param.name}
                              onChange={(e) => handleParameterChange(idx, 'name', e.target.value)}
                              placeholder="e.g. Hemoglobin"
                              style={{ fontWeight: 600 }}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={param.value}
                              onChange={(e) => handleParameterChange(idx, 'value', e.target.value)}
                              placeholder="14.2"
                              style={{ fontWeight: 700, width: '90px' }}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={param.unit}
                              onChange={(e) => handleParameterChange(idx, 'unit', e.target.value)}
                              placeholder="g/dL"
                              style={{ width: '70px' }}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={param.normal_range}
                              onChange={(e) => handleParameterChange(idx, 'normal_range', e.target.value)}
                              placeholder="13.0 - 17.0"
                              style={{ width: '110px' }}
                            />
                          </td>
                          <td>
                            <span className={`badge ${
                              param.flag === 'High' ? 'badge-danger' :
                              param.flag === 'Low' ? 'badge-warning' : 'badge-success'
                            }`}>
                              {param.flag}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => removeParameter(idx)}
                              style={{ color: 'var(--danger)' }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Optional PDF / File Attachment */}
              <div style={{
                background: 'var(--bg-subtle)',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px dashed var(--border)',
                marginBottom: '1.5rem'
              }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  Optional File Attachment (PDF Report / Scan)
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  style={{ background: '#ffffff' }}
                />
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('uhid_search')}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="btn btn-primary"
                  style={{ padding: '0.75rem 2rem' }}
                >
                  <CheckCircle size={18} />
                  {isUploading ? 'Uploading to Cloud...' : 'Publish & Sync with Doctor/Patient'}
                </button>
              </div>

              {uploadSuccess && (
                <div style={{
                  marginTop: '1rem',
                  padding: '0.75rem',
                  background: '#ecfdf5',
                  color: '#065f46',
                  borderRadius: '6px',
                  fontWeight: 600,
                  textAlign: 'center'
                }}>
                  ✓ Report successfully uploaded! Doctor and patient can now consult online.
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* View Report Modal */}
      {viewingReport && (
        <LabReportModal
          report={viewingReport}
          currentRole="laboratory"
          onClose={() => setViewingReport(null)}
        />
      )}
    </div>
  );
}
