import db from './database.js';

export function ensureNurseAndBillingSeeded() {
  // Ensure Nurse/Assistant demo user exists even on previously seeded DBs
  db.prepare(`
    INSERT OR IGNORE INTO users (id, hospital_id, name, email, phone, role, specialization, qualification, reg_number, opd_room)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'user-nurse-1',
    'hosp-1',
    'Sister Meera Nair',
    'nurse.aiims@medilink.in',
    '+91 98666 77889',
    'nurse',
    'OPD Nursing & Treatment Billing',
    'B.Sc Nursing, GNM',
    'INC-2014-66210',
    'Nursing Station A'
  );

  // Seed initial treatment bills if none exist yet
  const existingBills = db.prepare('SELECT count(*) as count FROM patient_bills').get();
  if (existingBills.count === 0) {
    const insertBill = db.prepare(`
      INSERT INTO patient_bills (
        id, bill_number, uhid, hospital_id, nurse_id, appointment_id,
        treatments_summary, items_json, nursing_notes,
        subtotal, discount, total_amount, status, payment_method, razorpay_order_id, razorpay_payment_id, paid_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const rahulItems = JSON.stringify([
      { name: 'OPD Specialist Consultation', category: 'Consultation', qty: 1, unit_price: 500, total: 500 },
      { name: 'Vitals & Emergency Triage Monitoring', category: 'Nursing Care', qty: 1, unit_price: 150, total: 150 },
      { name: 'IV Cannulation & Normal Saline Infusion', category: 'Procedure', qty: 1, unit_price: 450, total: 450 },
      { name: 'Antipyretic IM/IV Injection Administration', category: 'Medication Care', qty: 1, unit_price: 180, total: 180 }
    ]);

    insertBill.run(
      'bill-101',
      'BILL-ML-2026-101',
      '91-4521-8890-1234',
      'hosp-1',
      'user-nurse-1',
      'apt-101',
      'OPD Consultation, Vitals Triage, IV Fluid Infusion, Injection Administration',
      rahulItems,
      'Patient stabilized after IV antipyretic and hydration. Ready for digital UPI/Card settlement.',
      1280,
      80,
      1200,
      'Pending',
      null,
      null,
      null,
      null
    );

    const priyaItems = JSON.stringify([
      { name: 'OPD Specialist Consultation', category: 'Consultation', qty: 1, unit_price: 500, total: 500 },
      { name: 'Nebulization Therapy (Salbutamol + Budesonide)', category: 'Respiratory Care', qty: 2, unit_price: 250, total: 500 },
      { name: 'Pulse Oximetry & Peak Flow Monitoring', category: 'Nursing Care', qty: 1, unit_price: 150, total: 150 }
    ]);

    insertBill.run(
      'bill-102',
      'BILL-ML-2026-102',
      '91-7890-3412-5678',
      'hosp-1',
      'user-nurse-1',
      'apt-102',
      'OPD Consultation, Nebulization Therapy (x2), Respiratory Vitals Monitoring',
      priyaItems,
      'Bronchospasm relieved post 2 nebulization cycles. Patient paid via UPI.',
      1150,
      0,
      1150,
      'Paid',
      'Razorpay UPI',
      'order_rzp_test_seed102',
      'pay_rzp_test_seed102',
      new Date().toISOString()
    );
  }
}

export function seedDatabase() {
  const existingHospitals = db.prepare('SELECT count(*) as count FROM hospitals').get();
  if (existingHospitals.count > 0) {
    ensureNurseAndBillingSeeded();
    console.log('[Seed] Database already seeded. Skipping initial seed.');
    return;
  }

  console.log('[Seed] Seeding MediLink platform with initial hospitals, staff, and medical records...');

  const insertHospital = db.prepare(`
    INSERT INTO hospitals (id, name, code, category, state, city, address, contact_phone, contact_email, abdm_facility_id, total_beds)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const hospitals = [
    ['hosp-1', 'AIIMS (All India Institute of Medical Sciences)', 'AIIMS-DEL', 'Government Apex', 'Delhi', 'New Delhi', 'Sri Aurobindo Marg, Ansari Nagar', '+91 11 2658 8500', 'contact@aiims.edu', 'IN-DL-AIIMS-001', 2500],
    ['hosp-2', 'Apollo Hospitals Greams Road', 'APOLLO-CHE', 'Private Super Speciality', 'Tamil Nadu', 'Chennai', '21 Greams Lane, Thousand Lights', '+91 44 2829 0200', 'info@apollohospitals.com', 'IN-TN-APL-002', 800],
    ['hosp-3', 'Fortis Memorial Research Institute', 'FORTIS-GUR', 'Private Multi Speciality', 'Haryana', 'Gurugram', 'Sector 44, Opp HUDA City Centre', '+91 124 496 2200', 'care@fortishealthcare.com', 'IN-HR-FRT-003', 450],
    ['hosp-4', 'Lilavati Hospital & Research Centre', 'LILAVATI-MUM', 'Trust Super Speciality', 'Maharashtra', 'Mumbai', 'A-791, Bandra Reclamation, Bandra West', '+91 22 2675 1000', 'info@lilavatihospital.com', 'IN-MH-LIL-004', 350],
    ['hosp-5', 'Manipal Hospital HAL Airport Road', 'MANIPAL-BLR', 'Private Multi Speciality', 'Karnataka', 'Bengaluru', '98, HAL Old Airport Rd, Kodihalli', '+91 80 2502 4444', 'helpdesk@manipalhospitals.com', 'IN-KA-MAN-005', 600]
  ];

  for (const h of hospitals) {
    insertHospital.run(...h);
  }

  // Insert Users for each portal
  const insertUser = db.prepare(`
    INSERT INTO users (id, hospital_id, name, email, phone, role, specialization, qualification, reg_number, opd_room)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const users = [
    ['user-doc-1', 'hosp-1', 'Dr. Rajesh Sharma', 'dr.rajesh@aiims.edu', '+91 98765 43210', 'doctor', 'General Medicine', 'MBBS, MD (Medicine)', 'MCI-1998-34821', 'OPD-102'],
    ['user-doc-2', 'hosp-1', 'Dr. Ananya Iyer', 'dr.ananya@aiims.edu', '+91 98111 22334', 'doctor', 'Cardiology', 'MBBS, MD, DM (Cardio)', 'MCI-2005-55912', 'OPD-105'],
    ['user-rec-1', 'hosp-1', 'Priya Verma', 'reception.aiims@medilink.in', '+91 98222 33445', 'reception', 'Front Desk Officer', 'B.Sc Healthcare Admin', 'REC-001', 'Counter 1'],
    ['user-lab-1', 'hosp-1', 'Dr. Vikram Rao', 'lab.aiims@medilink.in', '+91 98333 44556', 'laboratory', 'Pathology & Diagnostics', 'MD Pathology', 'PATH-4482', 'Central Diagnostic Wing'],
    ['user-pharma-1', 'hosp-1', 'Amit Patel', 'pharmacy.aiims@medilink.in', '+91 98444 55667', 'pharmacy', 'Chief Pharmacist', 'B.Pharm, M.Pharm', 'PHARM-8821', 'Pharmacy Counter A'],
    ['user-nurse-1', 'hosp-1', 'Sister Meera Nair', 'nurse.aiims@medilink.in', '+91 98666 77889', 'nurse', 'OPD Nursing & Treatment Billing', 'B.Sc Nursing, GNM', 'INC-2014-66210', 'Nursing Station A'],
    ['user-admin-1', 'hosp-1', 'Dr. Sanjeev Kapoor', 'admin.aiims@medilink.in', '+91 98555 66778', 'hospital_admin', 'Medical Superintendent', 'MBBS, MHA', 'MS-0091', 'Admin Block A'],
    ['user-super-1', null, 'Neha Gupta', 'superadmin@medilink.in', '+91 99999 00000', 'super_admin', 'National Systems Director', 'B.Tech, M.Tech AI', 'HQ-001', 'MediLink National Command']
  ];

  for (const u of users) {
    insertUser.run(...u);
  }

  // Insert Patients with 14-digit Unique IDs (UHID)
  const insertPatient = db.prepare(`
    INSERT INTO patients (uhid, abha_address, full_name, gender, date_of_birth, age, phone, email, blood_group, emergency_contact, aadhaar_masked, address, city, state, pincode, allergies, chronic_conditions, primary_hospital_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const patients = [
    [
      '91-4521-8890-1234',
      'rahul.sharma@abdm',
      'Rahul Sharma',
      'Male',
      '1990-05-14',
      34,
      '+91 98765 12345',
      'rahul.sharma@gmail.com',
      'O+ Positive',
      '+91 98765 99999 (Wife: Sunita)',
      'XXXX-XXXX-4892',
      'Flat 402, Mayur Vihar Phase 1',
      'New Delhi',
      'Delhi',
      '110091',
      'Penicillin (Causes rash)',
      'Type 2 Diabetes Mellitus (Controlled)',
      'hosp-1'
    ],
    [
      '91-7890-3412-5678',
      'priya.nair@abdm',
      'Priya Nair',
      'Female',
      '1996-08-22',
      28,
      '+91 98123 45678',
      'priya.nair@outlook.com',
      'B+ Positive',
      '+91 98123 88888 (Father: K. Nair)',
      'XXXX-XXXX-7134',
      'B-12, Indiranagar 100ft Road',
      'Bengaluru',
      'Karnataka',
      '560038',
      'Dust, Sulfa Drugs',
      'Bronchial Asthma (Mild)',
      'hosp-5'
    ],
    [
      '91-2309-8812-9901',
      'kavita.patel@abdm',
      'Kavita Patel',
      'Female',
      '1966-11-30',
      58,
      '+91 98234 56789',
      'kavita.patel@yahoo.com',
      'A+ Positive',
      '+91 98234 77777 (Son: Aman)',
      'XXXX-XXXX-9023',
      '14, Juhu Tara Road',
      'Mumbai',
      'Maharashtra',
      '400049',
      'None reported',
      'Hypertension, Hypothyroidism',
      'hosp-4'
    ]
  ];

  for (const p of patients) {
    insertPatient.run(...p);
  }

  // Insert Appointments
  const insertAppointment = db.prepare(`
    INSERT INTO appointments (id, token_number, uhid, hospital_id, doctor_id, department, appointment_date, appointment_time, status, symptoms, priority, booked_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const todayStr = new Date().toISOString().split('T')[0];

  const appointments = [
    ['apt-101', 'OPD-GEN-101', '91-4521-8890-1234', 'hosp-1', 'user-doc-1', 'General Medicine', todayStr, '09:30 AM', 'Waiting', 'High fever since 3 days, body aches, persistent dry cough', 'Urgent', 'reception'],
    ['apt-102', 'OPD-GEN-102', '91-7890-3412-5678', 'hosp-1', 'user-doc-1', 'General Medicine', todayStr, '10:00 AM', 'Completed', 'Shortness of breath with wheezing, chest tightness', 'Normal', 'patient'],
    ['apt-103', 'OPD-CARD-201', '91-2309-8812-9901', 'hosp-1', 'user-doc-2', 'Cardiology', todayStr, '10:30 AM', 'Waiting', 'Routine blood pressure review, occasional dizziness', 'Normal', 'reception']
  ];

  for (const a of appointments) {
    insertAppointment.run(...a);
  }

  // Insert Consultations
  const insertConsultation = db.prepare(`
    INSERT INTO consultations (id, appointment_id, uhid, doctor_id, hospital_id, vitals_bp, vitals_pulse, vitals_spo2, vitals_temp, vitals_weight, chief_complaints, clinical_findings, diagnosis, doctor_notes, follow_up_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertConsultation.run(
    'con-501',
    'apt-102',
    '91-7890-3412-5678',
    'user-doc-1',
    'hosp-1',
    '118/76 mmHg',
    78,
    98,
    98.4,
    58.5,
    'Mild breathlessness on exertion, night cough',
    'Bilateral expiratory wheezing heard on auscultation. Throat clear.',
    'Acute Exacerbation of Bronchial Asthma',
    'Patient prescribed inhaler and oral bronchodilator. Re-check in 7 days. Advised avoiding cold beverages and dust.',
    '2026-10-21'
  );

  // Insert Prescriptions & Items
  const insertPrescription = db.prepare(`
    INSERT INTO prescriptions (id, consultation_id, uhid, doctor_id, hospital_id, diet_instructions, general_advice, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertPrescription.run(
    'rx-901',
    'con-501',
    '91-7890-3412-5678',
    'user-doc-1',
    'hosp-1',
    'Warm fluids, steam inhalation twice daily',
    'Use rescue inhaler if breathlessness increases. Keep rooms well ventilated.',
    'Active'
  );

  const insertRxItem = db.prepare(`
    INSERT INTO prescription_items (id, prescription_id, medicine_name, dosage_form, dosage_strength, frequency, timing, duration_days, quantity_prescribed, quantity_dispensed, dispense_status, special_notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const rxItems = [
    ['rxitem-1', 'rx-901', 'Levosalbutamol + Ipratropium Inhaler', 'Inhaler', '50mcg / 20mcg', '2 Puffs Twice daily', 'As needed', 30, 1, 0, 'Pending', 'Rinse mouth after each inhalation'],
    ['rxitem-2', 'rx-901', 'Montelukast + Levocetirizine', 'Tablet', '10mg / 5mg', '0-0-1 (Night)', 'Bedtime', 14, 14, 0, 'Pending', 'Take with warm water at bedtime'],
    ['rxitem-3', 'rx-901', 'Acebrophylline', 'Capsule', '100mg', '1-0-1', 'After Food', 7, 14, 0, 'Pending', 'Mucolytic to ease breathing']
  ];

  for (const item of rxItems) {
    insertRxItem.run(...item);
  }

  // Insert Lab Orders
  const insertLabOrder = db.prepare(`
    INSERT INTO lab_orders (id, uhid, doctor_id, hospital_id, consultation_id, test_name, test_code, test_category, clinical_indication, urgency, status, sample_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const labOrders = [
    ['lab-ord-1', '91-4521-8890-1234', 'user-doc-1', 'hosp-1', null, 'Complete Blood Count (CBC) with Platelets', 'LAB-CBC-01', 'Hematology', 'Evaluate for infectious etiology / Dengue / Typhoid fever', 'Urgent', 'Report Ready', 'Blood (EDTA)'],
    ['lab-ord-2', '91-4521-8890-1234', 'user-doc-1', 'hosp-1', null, 'HbA1c (Glycosylated Hemoglobin)', 'LAB-HBA1C-02', 'Biochemistry', 'Routine diabetes glycemic control check', 'Routine', 'Prescribed', 'Blood (Whole)'],
    ['lab-ord-3', '91-7890-3412-5678', 'user-doc-1', 'hosp-1', 'con-501', 'Absolute Eosinophil Count (AEC)', 'LAB-AEC-03', 'Hematology', 'Asthma and allergic diathesis evaluation', 'Routine', 'Testing In-Progress', 'Blood']
  ];

  for (const ord of labOrders) {
    insertLabOrder.run(...ord);
  }

  // Insert Lab Report for the completed lab order
  const insertLabReport = db.prepare(`
    INSERT INTO lab_reports (id, lab_order_id, uhid, technician_id, pathologist_id, report_title, findings_summary, parameters_json, doctor_remarks, verified_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const cbcParams = JSON.stringify([
    { name: 'Hemoglobin (Hb)', value: '14.5', unit: 'g/dL', normal_range: '13.0 - 17.0', flag: 'Normal' },
    { name: 'Total Leukocyte Count (TLC)', value: '11,800', unit: '/mcL', normal_range: '4,000 - 11,000', flag: 'High (Leukocytosis)' },
    { name: 'Platelet Count', value: '1,95,000', unit: '/mcL', normal_range: '1,50,000 - 4,50,000', flag: 'Normal' },
    { name: 'Neutrophils', value: '78', unit: '%', normal_range: '40 - 70', flag: 'High' },
    { name: 'Lymphocytes', value: '18', unit: '%', normal_range: '20 - 40', flag: 'Low' },
    { name: 'ESR (Erythrocyte Sedimentation Rate)', value: '28', unit: 'mm/1st hr', normal_range: '0 - 15', flag: 'High' }
  ]);

  insertLabReport.run(
    'rep-801',
    'lab-ord-1',
    '91-4521-8890-1234',
    'user-lab-1',
    'user-lab-1',
    'Complete Blood Count (CBC) Automated Profile',
    'Mild neutrophilic leukocytosis with elevated ESR suggestive of acute bacterial infection. Platelet counts are adequate ruling out active dengue thrombocytopenia.',
    cbcParams,
    'Advised initiating oral broad-spectrum antibiotic and antipyretics. Monitor fever temperature every 4 hours.',
    'Dr. Vikram Rao, MD Pathology'
  );

  // Insert Pharmacy Inventory (Popular essential Indian pharmaceutical drugs)
  const insertStock = db.prepare(`
    INSERT INTO pharmacy_inventory (id, hospital_id, medicine_name, generic_name, batch_number, dosage_form, strength, quantity_in_stock, unit_price, expiry_date, manufacturer)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const stocks = [
    ['stk-1', 'hosp-1', 'Dolo 650', 'Paracetamol', 'DL-2026-44', 'Tablet', '650mg', 850, 2.50, '2027-12-31', 'Micro Labs'],
    ['stk-2', 'hosp-1', 'Augmentin 625 Duo', 'Amoxicillin + Clavulanic Acid', 'AUG-9912', 'Tablet', '625mg', 340, 22.00, '2027-08-31', 'GSK Pharmaceuticals'],
    ['stk-3', 'hosp-1', 'Pantocid 40', 'Pantoprazole Sodium', 'PC-8812', 'Tablet', '40mg', 520, 9.80, '2028-01-31', 'Sun Pharma'],
    ['stk-4', 'hosp-1', 'Glycomet 500 SR', 'Metformin Hydrochloride', 'GLY-7731', 'Tablet', '500mg', 600, 3.20, '2027-05-31', 'USV Private Limited'],
    ['stk-5', 'hosp-1', 'Atorva 20', 'Atorvastatin Calcium', 'AT-3391', 'Tablet', '20mg', 420, 14.50, '2027-10-31', 'Zydus Cadila'],
    ['stk-6', 'hosp-1', 'Montair LC', 'Montelukast + Levocetirizine', 'ML-5521', 'Tablet', '10mg / 5mg', 290, 18.00, '2027-11-30', 'Cipla'],
    ['stk-7', 'hosp-1', 'Duolin Inhaler', 'Levosalbutamol + Ipratropium', 'DU-1029', 'Inhaler', '50mcg/20mcg', 85, 245.00, '2027-04-30', 'Cipla'],
    ['stk-8', 'hosp-1', 'Azithral 500', 'Azithromycin', 'AZ-6621', 'Tablet', '500mg', 310, 24.00, '2027-09-30', 'Alembic Pharmaceuticals']
  ];

  for (const s of stocks) {
    insertStock.run(...s);
  }

  ensureNurseAndBillingSeeded();
  console.log('[Seed] Database successfully seeded with full Indian healthcare ecosystem data!');
}
