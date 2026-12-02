-- ================================================================
-- MEDILINK: Centralized Healthcare & Hospital Cloud Schema
-- Multi-portal, Paperless, Centralized across India with Unique Patient ID (UHID/ABHA)
-- Compatible with SQLite, PostgreSQL, and MySQL
-- ================================================================

-- 1. HOSPITALS (Registered healthcare institutions across India)
CREATE TABLE IF NOT EXISTS hospitals (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    category TEXT DEFAULT 'Multispeciality Hospital', -- Govt, Private, Diagnostic Center, Clinic
    state TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    abdm_facility_id TEXT, -- Ayushman Bharat Health Facility Registry (HFR)
    status TEXT DEFAULT 'Active', -- Active, Pending Verification, Suspended
    total_beds INTEGER DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. DEPARTMENTS
CREATE TABLE IF NOT EXISTS departments (
    id TEXT PRIMARY KEY,
    hospital_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    head_of_dept TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

-- 3. STAFF & DOCTORS (Users with role-based access)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    hospital_id TEXT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT DEFAULT 'hashed_default_pwd',
    phone TEXT,
    role TEXT NOT NULL, -- 'reception', 'doctor', 'patient', 'pharmacy', 'laboratory', 'hospital_admin', 'super_admin'
    specialization TEXT,
    qualification TEXT,
    reg_number TEXT, -- State / National Medical Council Registration
    department_id TEXT,
    opd_room TEXT,
    is_available INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

-- 4. PATIENTS (Centralized Master Patient Registry across India)
CREATE TABLE IF NOT EXISTS patients (
    uhid TEXT PRIMARY KEY, -- Unique Health Identifier (14-digit format: e.g. 91-4521-8890-1234)
    abha_address TEXT, -- e.g. rahul.sharma@abdm
    full_name TEXT NOT NULL,
    gender TEXT NOT NULL,
    date_of_birth TEXT NOT NULL,
    age INTEGER,
    phone TEXT NOT NULL,
    email TEXT,
    blood_group TEXT,
    emergency_contact TEXT,
    aadhaar_masked TEXT, -- e.g. XXXX-XXXX-4892
    address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    allergies TEXT,
    chronic_conditions TEXT,
    primary_hospital_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. APPOINTMENTS & OPD QUEUE
CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    token_number TEXT NOT NULL, -- e.g. OPD-GEN-102
    uhid TEXT NOT NULL,
    hospital_id TEXT NOT NULL,
    doctor_id TEXT NOT NULL,
    department TEXT NOT NULL,
    appointment_date TEXT NOT NULL,
    appointment_time TEXT NOT NULL,
    status TEXT DEFAULT 'Waiting', -- 'Waiting', 'In-Consultation', 'Completed', 'Cancelled', 'Referred to Lab'
    symptoms TEXT,
    priority TEXT DEFAULT 'Normal', -- 'Normal', 'Urgent', 'Emergency'
    booked_by TEXT DEFAULT 'reception', -- 'reception', 'patient', 'online'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uhid) REFERENCES patients(uhid),
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

-- 6. MEDICAL CONSULTATIONS & VITALS
CREATE TABLE IF NOT EXISTS consultations (
    id TEXT PRIMARY KEY,
    appointment_id TEXT,
    uhid TEXT NOT NULL,
    doctor_id TEXT NOT NULL,
    hospital_id TEXT NOT NULL,
    consultation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    vitals_bp TEXT,
    vitals_pulse INTEGER,
    vitals_spo2 INTEGER,
    vitals_temp REAL,
    vitals_weight REAL,
    chief_complaints TEXT,
    clinical_findings TEXT,
    diagnosis TEXT NOT NULL,
    doctor_notes TEXT,
    follow_up_date TEXT,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id),
    FOREIGN KEY (uhid) REFERENCES patients(uhid),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

-- 7. E-PRESCRIPTIONS (Digital paperless prescriptions)
CREATE TABLE IF NOT EXISTS prescriptions (
    id TEXT PRIMARY KEY,
    consultation_id TEXT,
    uhid TEXT NOT NULL,
    doctor_id TEXT NOT NULL,
    hospital_id TEXT NOT NULL,
    prescription_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    diet_instructions TEXT,
    general_advice TEXT,
    status TEXT DEFAULT 'Active', -- 'Active', 'Partially Dispensed', 'Dispensed', 'Expired'
    FOREIGN KEY (consultation_id) REFERENCES consultations(id),
    FOREIGN KEY (uhid) REFERENCES patients(uhid),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

-- 8. PRESCRIPTION ITEMS (Medications prescribed)
CREATE TABLE IF NOT EXISTS prescription_items (
    id TEXT PRIMARY KEY,
    prescription_id TEXT NOT NULL,
    medicine_name TEXT NOT NULL,
    dosage_form TEXT DEFAULT 'Tablet', -- Tablet, Capsule, Syrup, Injection, Ointment, Drops
    dosage_strength TEXT, -- 500mg, 10mg, 5ml
    frequency TEXT NOT NULL, -- '1-0-1' (Morning-Afternoon-Night)
    timing TEXT DEFAULT 'After Food', -- 'After Food', 'Before Food', 'With Food', 'Bedtime'
    duration_days INTEGER NOT NULL,
    quantity_prescribed INTEGER NOT NULL,
    quantity_dispensed INTEGER DEFAULT 0,
    dispense_status TEXT DEFAULT 'Pending', -- 'Pending', 'Dispensed', 'Out of Stock'
    special_notes TEXT,
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id)
);

-- 9. LABORATORY ORDERS & DIAGNOSTIC TESTS
CREATE TABLE IF NOT EXISTS lab_orders (
    id TEXT PRIMARY KEY,
    uhid TEXT NOT NULL,
    doctor_id TEXT NOT NULL,
    hospital_id TEXT NOT NULL,
    consultation_id TEXT,
    test_name TEXT NOT NULL,
    test_code TEXT,
    test_category TEXT DEFAULT 'Pathology', -- Pathology, Biochemistry, Hematology, Radiology, Microbiology
    clinical_indication TEXT,
    urgency TEXT DEFAULT 'Routine', -- Routine, Urgent, STAT
    status TEXT DEFAULT 'Prescribed', -- 'Prescribed', 'Sample Collected', 'Testing In-Progress', 'Report Ready', 'Reviewed by Doctor'
    sample_type TEXT, -- Blood, Urine, Sputum, Swab, Biopsy
    ordered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sample_collected_at TIMESTAMP,
    completed_at TIMESTAMP,
    FOREIGN KEY (uhid) REFERENCES patients(uhid),
    FOREIGN KEY (doctor_id) REFERENCES users(id),
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

-- 10. LAB REPORTS & RESULTS (Direct digital upload & parameter values)
CREATE TABLE IF NOT EXISTS lab_reports (
    id TEXT PRIMARY KEY,
    lab_order_id TEXT NOT NULL,
    uhid TEXT NOT NULL,
    technician_id TEXT,
    pathologist_id TEXT,
    report_title TEXT NOT NULL,
    findings_summary TEXT,
    parameters_json TEXT, -- JSON array of [{ name: 'Hemoglobin', value: '14.2', unit: 'g/dL', normal_range: '13.0-17.0', flag: 'Normal' }]
    attachment_url TEXT, -- Uploaded PDF or image scan url
    doctor_remarks TEXT, -- Follow-up remarks by the consulting doctor
    doctor_reviewed_at TIMESTAMP,
    verified_by TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lab_order_id) REFERENCES lab_orders(id),
    FOREIGN KEY (uhid) REFERENCES patients(uhid)
);

-- 11. PHARMACY INVENTORY & DISPENSING
CREATE TABLE IF NOT EXISTS pharmacy_inventory (
    id TEXT PRIMARY KEY,
    hospital_id TEXT NOT NULL,
    medicine_name TEXT NOT NULL,
    generic_name TEXT,
    batch_number TEXT NOT NULL,
    dosage_form TEXT NOT NULL,
    strength TEXT NOT NULL,
    quantity_in_stock INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    expiry_date TEXT NOT NULL,
    manufacturer TEXT,
    reorder_level INTEGER DEFAULT 50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

CREATE TABLE IF NOT EXISTS pharmacy_dispense_logs (
    id TEXT PRIMARY KEY,
    hospital_id TEXT NOT NULL,
    prescription_id TEXT NOT NULL,
    uhid TEXT NOT NULL,
    pharmacist_id TEXT,
    dispense_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount REAL,
    payment_mode TEXT DEFAULT 'Cash', -- Cash, UPI, Card, Free Scheme/Govt
    status TEXT DEFAULT 'Completed',
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id),
    FOREIGN KEY (uhid) REFERENCES patients(uhid)
);

-- 12. AUDIT LOG (ABDM & National Compliance access tracking)
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    actor_id TEXT,
    actor_role TEXT,
    uhid TEXT,
    action TEXT NOT NULL, -- 'REGISTER_PATIENT', 'CONSULTATION_CREATED', 'PRESCRIPTION_DISPENSED', 'LAB_REPORT_UPLOADED', 'REPORT_VIEWED'
    details TEXT,
    ip_address TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ================================================================
-- 13. PERFORMANCE & SCALABILITY INDEXES (Optimized for 1M+ Records)
-- ================================================================

-- Patient Registry Fast Lookups
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone);
CREATE INDEX IF NOT EXISTS idx_patients_abha ON patients(abha_address);
CREATE INDEX IF NOT EXISTS idx_patients_aadhaar ON patients(aadhaar_masked);
CREATE INDEX IF NOT EXISTS idx_patients_created_at ON patients(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_patients_hospital ON patients(primary_hospital_id);

-- Appointment & OPD Queue Optimization (Fast filter by hospital, date, status, doctor)
CREATE INDEX IF NOT EXISTS idx_appointments_uhid ON appointments(uhid);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_queue ON appointments(hospital_id, appointment_date, status, doctor_id);

-- Medical Consultations & Longitudinal EHR Lookups
CREATE INDEX IF NOT EXISTS idx_consultations_uhid ON consultations(uhid);
CREATE INDEX IF NOT EXISTS idx_consultations_doctor ON consultations(doctor_id);
CREATE INDEX IF NOT EXISTS idx_consultations_date ON consultations(consultation_date DESC);

-- Prescriptions & Dispensing
CREATE INDEX IF NOT EXISTS idx_prescriptions_uhid ON prescriptions(uhid);
CREATE INDEX IF NOT EXISTS idx_prescriptions_status ON prescriptions(status);
CREATE INDEX IF NOT EXISTS idx_prescription_items_rx ON prescription_items(prescription_id);

-- Lab Diagnostic Orders & Reports
CREATE INDEX IF NOT EXISTS idx_lab_orders_uhid ON lab_orders(uhid);
CREATE INDEX IF NOT EXISTS idx_lab_orders_status ON lab_orders(status);
CREATE INDEX IF NOT EXISTS idx_lab_reports_uhid ON lab_reports(uhid);
CREATE INDEX IF NOT EXISTS idx_lab_reports_order ON lab_reports(lab_order_id);

-- Pharmacy Inventory & Auditing
CREATE INDEX IF NOT EXISTS idx_pharmacy_inventory_hosp ON pharmacy_inventory(hospital_id, medicine_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_uhid ON audit_logs(uhid);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- 14. NURSING TREATMENTS & PATIENT BILLING (Nurse/Assistant Desk + Razorpay UPI/Card)
CREATE TABLE IF NOT EXISTS patient_bills (
    id TEXT PRIMARY KEY,
    bill_number TEXT UNIQUE NOT NULL,
    uhid TEXT NOT NULL,
    hospital_id TEXT NOT NULL,
    nurse_id TEXT,
    appointment_id TEXT,
    treatments_summary TEXT NOT NULL,
    items_json TEXT NOT NULL,
    nursing_notes TEXT,
    subtotal REAL NOT NULL,
    discount REAL DEFAULT 0,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'Pending', -- 'Pending', 'Paid'
    payment_method TEXT,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    razorpay_signature TEXT,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uhid) REFERENCES patients(uhid),
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
    FOREIGN KEY (nurse_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_patient_bills_uhid ON patient_bills(uhid);
CREATE INDEX IF NOT EXISTS idx_patient_bills_status ON patient_bills(status);
CREATE INDEX IF NOT EXISTS idx_patient_bills_hospital ON patient_bills(hospital_id, created_at DESC);

