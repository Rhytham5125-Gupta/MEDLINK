import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Role-based mock credentials / directory
const DEMO_ACCOUNTS = [
  { role: 'reception', email: 'reception.aiims@medilink.in', name: 'Priya Verma', hospital_id: 'hosp-1' },
  { role: 'doctor', email: 'dr.rajesh@aiims.edu', name: 'Dr. Rajesh Sharma', hospital_id: 'hosp-1', id: 'user-doc-1' },
  { role: 'patient', email: 'rahul.sharma@gmail.com', name: 'Rahul Sharma', uhid: '91-4521-8890-1234' },
  { role: 'pharmacy', email: 'pharmacy.aiims@medilink.in', name: 'Amit Patel', hospital_id: 'hosp-1' },
  { role: 'laboratory', email: 'lab.aiims@medilink.in', name: 'Dr. Vikram Rao', hospital_id: 'hosp-1' },
  { role: 'hospital_admin', email: 'admin.aiims@medilink.in', name: 'Dr. Sanjeev Kapoor', hospital_id: 'hosp-1' },
  { role: 'super_admin', email: 'superadmin@medilink.in', name: 'Neha Gupta', hospital_id: null }
];

// Login endpoint
router.post('/login', (req, res) => {
  try {
    const { email, password, role, uhid } = req.body;

    // If patient logging in with UHID
    if (role === 'patient' && uhid) {
      const patient = db.prepare('SELECT * FROM patients WHERE uhid = ?').get(uhid.trim());
      if (patient) {
        return res.json({
          user: {
            id: patient.uhid,
            uhid: patient.uhid,
            name: patient.full_name,
            email: patient.email,
            phone: patient.phone,
            role: 'patient',
            blood_group: patient.blood_group,
            primary_hospital_id: patient.primary_hospital_id
          },
          token: 'medilink-token-' + Date.now()
        });
      }
    }

    // Standard user login by email or role
    let user = null;
    if (email) {
      user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim());
    }
    if (!user && role) {
      user = db.prepare('SELECT * FROM users WHERE role = ? LIMIT 1').get(role);
    }

    if (!user) {
      // Check if matching patient by email
      const patient = db.prepare('SELECT * FROM patients WHERE email = ? LIMIT 1').get(email);
      if (patient) {
        return res.json({
          user: {
            id: patient.uhid,
            uhid: patient.uhid,
            name: patient.full_name,
            email: patient.email,
            role: 'patient'
          },
          token: 'medilink-token-' + Date.now()
        });
      }
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        specialization: user.specialization,
        hospital_id: user.hospital_id,
        opd_room: user.opd_room
      },
      token: 'medilink-token-' + Date.now()
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// Demo accounts endpoint for quick login
router.get('/demo-accounts', (req, res) => {
  res.json(DEMO_ACCOUNTS);
});

export default router;
