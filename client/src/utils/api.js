const API_BASE = '/api';

export async function fetchJson(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'API request failed' }));
    throw new Error(errorData.error || `Request failed with status ${response.status}`);
  }

  return response.json();
}

// Patients API
export const apiPatients = {
  search: (q = '') => fetchJson(`/patients/search?q=${encodeURIComponent(q)}`),
  get: (uhid) => fetchJson(`/patients/${encodeURIComponent(uhid)}`),
  register: (patientData) => fetchJson('/patients/register', {
    method: 'POST',
    body: JSON.stringify(patientData)
  })
};

// Appointments API
export const apiAppointments = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchJson(`/appointments${query ? `?${query}` : ''}`);
  },
  book: (data) => fetchJson('/appointments/book', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateStatus: (id, status) => fetchJson(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
};

// Doctors API
export const apiDoctors = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchJson(`/doctors${query ? `?${query}` : ''}`);
  },
  getQueue: (doctorId) => fetchJson(`/doctors/${doctorId}/queue`)
};

// Prescriptions & Consultations API
export const apiPrescriptions = {
  create: (data) => fetchJson('/prescriptions/create', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  get: (id) => fetchJson(`/prescriptions/${id}`)
};

// Laboratory API
export const apiLab = {
  getOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchJson(`/lab/orders${query ? `?${query}` : ''}`);
  },
  updateStatus: (id, status, sample_type) => fetchJson(`/lab/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, sample_type })
  }),
  uploadReport: async (formData) => {
    const response = await fetch(`${API_BASE}/lab/upload-report`, {
      method: 'POST',
      body: formData
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(err.error || 'Upload failed');
    }
    return response.json();
  },
  submitReview: (reportId, doctorId, doctorRemarks) => fetchJson(`/lab/reports/${reportId}/doctor-review`, {
    method: 'POST',
    body: JSON.stringify({ doctor_id: doctorId, doctor_remarks: doctorRemarks })
  })
};

// Pharmacy API
export const apiPharmacy = {
  getPrescriptions: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchJson(`/pharmacy/prescriptions${query ? `?${query}` : ''}`);
  },
  getInventory: (hospitalId) => fetchJson(`/pharmacy/inventory${hospitalId ? `?hospital_id=${hospitalId}` : ''}`),
  dispense: (data) => fetchJson('/pharmacy/dispense', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  addStock: (data) => fetchJson('/pharmacy/inventory/add', {
    method: 'POST',
    body: JSON.stringify(data)
  })
};

// Hospital Admin API
export const apiHospitalAdmin = {
  getStats: (hospitalId) => fetchJson(`/hospital-admin/stats${hospitalId ? `?hospital_id=${hospitalId}` : ''}`),
  getStaff: (hospitalId) => fetchJson(`/hospital-admin/staff${hospitalId ? `?hospital_id=${hospitalId}` : ''}`),
  addStaff: (data) => fetchJson('/hospital-admin/staff', {
    method: 'POST',
    body: JSON.stringify(data)
  })
};

// Super Admin API (Company HQ)
export const apiSuperAdmin = {
  getAnalytics: () => fetchJson('/super-admin/analytics'),
  getHospitals: () => fetchJson('/super-admin/hospitals'),
  onboardHospital: (data) => fetchJson('/super-admin/hospitals', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  getRegistry: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchJson(`/super-admin/registry${query ? `?${query}` : ''}`);
  }
};

// Nursing Treatments & Razorpay Billing API
export const apiBilling = {
  getBills: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchJson(`/billing/bills${query ? `?${query}` : ''}`);
  },
  createBill: (data) => fetchJson('/billing/bills', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  markPaid: (billId, payment_method, actor_id) => fetchJson(`/billing/bills/${billId}/mark-paid`, {
    method: 'PATCH',
    body: JSON.stringify({ payment_method, actor_id })
  }),
  getRazorpayConfig: () => fetchJson('/billing/razorpay-config'),
  createRazorpayOrder: (bill_id) => fetchJson('/billing/razorpay/create-order', {
    method: 'POST',
    body: JSON.stringify({ bill_id })
  }),
  verifyRazorpayPayment: (payload) => fetchJson('/billing/razorpay/verify', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
};
