import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Helper to generate 14-digit UHID (e.g., 91-4521-8890-1234)
function generateUHID() {
  const p1 = '91'; // India country prefix
  const p2 = Math.floor(1000 + Math.random() * 9000);
  const p3 = Math.floor(1000 + Math.random() * 9000);
  const p4 = Math.floor(1000 + Math.random() * 9000);
  return `${p1}-${p2}-${p3}-${p4}`;
}

// Search patients by UHID, phone, name, or Aadhaar
router.get('/search', (req, res) => {
  try {
    const q = req.query.q ? req.query.q.trim() : '';
    if (!q) {
      const patients = db.prepare('SELECT * FROM patients ORDER BY created_at DESC LIMIT 20').all();
      return res.json(patients);
    }

    const searchQuery = `%${q}%`;
    const patients = db.prepare(`
      SELECT * FROM patients 
      WHERE uhid LIKE ? 
         OR phone LIKE ? 
         OR full_name LIKE ? 
         OR abha_address LIKE ?
         OR aadhaar_masked LIKE ?
      ORDER BY created_at DESC 
      LIMIT 25
    `).all(searchQuery, searchQuery, searchQuery, searchQuery, searchQuery);

    res.json(patients);
  } catch (err) {
    console.error('Error searching patients:', err);
    res.status(500).json({ error: 'Failed to search patients' });
  }
});

// Get patient by UHID with complete medical history
router.get('/:uhid', (req, res) => {
  try {
    const { uhid } = req.params;
    const patient = db.prepare('SELECT * FROM patients WHERE uhid = ?').get(uhid);

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found with this UHID' });
    }

    // Past appointments
    const appointments = db.prepare(`
      SELECT a.*, h.name as hospital_name, u.name as doctor_name
      FROM appointments a
      LEFT JOIN hospitals h ON a.hospital_id = h.id
      LEFT JOIN users u ON a.doctor_id = u.id
      WHERE a.uhid = ?
      ORDER BY a.appointment_date DESC, a.created_at DESC
    `).all(uhid);

    // Consultations & diagnoses
    const consultations = db.prepare(`
      SELECT c.*, u.name as doctor_name, u.specialization
      FROM consultations c
      LEFT JOIN users u ON c.doctor_id = u.id
      WHERE c.uhid = ?
      ORDER BY c.consultation_date DESC
    `).all(uhid);

    // Prescriptions with items
    const prescriptions = db.prepare(`
      SELECT p.*, u.name as doctor_name, h.name as hospital_name
      FROM prescriptions p
      LEFT JOIN users u ON p.doctor_id = u.id
      LEFT JOIN hospitals h ON p.hospital_id = h.id
      WHERE p.uhid = ?
      ORDER BY p.prescription_date DESC
    `).all(uhid);

    const fullPrescriptions = prescriptions.map(p => {
      const items = db.prepare('SELECT * FROM prescription_items WHERE prescription_id = ?').all(p.id);
      return { ...p, items };
    });

    // Lab orders & reports
    const labOrders = db.prepare(`
      SELECT lo.*, lr.id as report_id, lr.report_title, lr.findings_summary, lr.parameters_json, lr.doctor_remarks, lr.attachment_url, u.name as doctor_name
      FROM lab_orders lo
      LEFT JOIN lab_reports lr ON lo.id = lr.lab_order_id
      LEFT JOIN users u ON lo.doctor_id = u.id
      WHERE lo.uhid = ?
      ORDER BY lo.ordered_at DESC
    `).all(uhid);

    // Treatment bills & Razorpay payment status
    const bills = db.prepare(`
      SELECT b.*, h.name as hospital_name, h.address as hospital_address, h.contact_phone as hospital_phone,
             u.name as nurse_name, u.opd_room as nursing_station
      FROM patient_bills b
      LEFT JOIN hospitals h ON b.hospital_id = h.id
      LEFT JOIN users u ON b.nurse_id = u.id
      WHERE b.uhid = ?
      ORDER BY b.created_at DESC
    `).all(uhid).map(b => {
      let items = [];
      try {
        items = b.items_json ? JSON.parse(b.items_json) : [];
      } catch {
        items = [];
      }
      return { ...b, items };
    });

    res.json({
      ...patient,
      appointments,
      consultations,
      prescriptions: fullPrescriptions,
      labOrders,
      bills
    });
  } catch (err) {
    console.error('Error fetching patient details:', err);
    res.status(500).json({ error: 'Failed to fetch patient details' });
  }
});

// Register new patient with auto-generated 14-digit UHID
router.post('/register', (req, res) => {
  try {
    const {
      full_name,
      gender,
      date_of_birth,
      age,
      phone,
      email,
      blood_group,
      emergency_contact,
      aadhaar_last4,
      address,
      city,
      state,
      pincode,
      allergies,
      chronic_conditions,
      hospital_id
    } = req.body;

    if (!full_name || !phone || !gender) {
      return res.status(400).json({ error: 'Full name, gender, and phone number are required' });
    }

    // Check duplicate phone or generate UHID
    let uhid = generateUHID();
    while (db.prepare('SELECT uhid FROM patients WHERE uhid = ?').get(uhid)) {
      uhid = generateUHID();
    }

    const sanitizedName = full_name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const abha_address = `${sanitizedName}.${Math.floor(100 + Math.random() * 900)}@abdm`;
    const aadhaar_masked = aadhaar_last4 ? `XXXX-XXXX-${aadhaar_last4}` : 'Not provided';

    const insert = db.prepare(`
      INSERT INTO patients (
        uhid, abha_address, full_name, gender, date_of_birth, age, phone, email,
        blood_group, emergency_contact, aadhaar_masked, address, city, state,
        pincode, allergies, chronic_conditions, primary_hospital_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(
      uhid,
      abha_address,
      full_name,
      gender,
      date_of_birth || '1995-01-01',
      age || 30,
      phone,
      email || '',
      blood_group || 'Unknown',
      emergency_contact || '',
      aadhaar_masked,
      address || '',
      city || 'New Delhi',
      state || 'Delhi',
      pincode || '110001',
      allergies || 'None',
      chronic_conditions || 'None',
      hospital_id || 'hosp-1'
    );

    // Record in Audit Log
    db.prepare(`
      INSERT INTO audit_logs (id, actor_role, uhid, action, details)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      'aud-' + Date.now(),
      'reception',
      uhid,
      'REGISTER_PATIENT',
      `Registered new patient ${full_name} with UHID ${uhid} and ABHA ${abha_address}`
    );

    const newPatient = db.prepare('SELECT * FROM patients WHERE uhid = ?').get(uhid);
    res.status(201).json(newPatient);
  } catch (err) {
    console.error('Error registering patient:', err);
    res.status(500).json({ error: 'Failed to register patient' });
  }
});

export default router;
