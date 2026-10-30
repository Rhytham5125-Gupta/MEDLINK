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

// Google Authentication endpoint
router.post('/google', (req, res) => {
  try {
    const { credential, email, name, role, photo_url } = req.body;

    let googleEmail = email;
    let googleName = name;
    let googlePhoto = photo_url;

    // Decode Google JWT if credential string was provided by Google Identity Services
    if (credential) {
      try {
        const payloadPart = credential.split('.')[1];
        if (payloadPart) {
          const decoded = JSON.parse(Buffer.from(payloadPart, 'base64').toString('utf8'));
          googleEmail = decoded.email || googleEmail;
          googleName = decoded.name || googleName;
          googlePhoto = decoded.picture || googlePhoto;
        }
      } catch (decodeErr) {
        console.warn('[Google Auth] Could not base64 decode credential payload:', decodeErr.message);
      }
    }

    if (!googleEmail) {
      return res.status(400).json({ error: 'Google email is required for authentication' });
    }

    const selectedRole = role || 'patient';
    const cleanEmail = googleEmail.trim().toLowerCase();

    // 1. Check if user exists in staff/users table
    let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);

    // 2. If logging in as patient or user not in staff table
    if (!user && selectedRole === 'patient') {
      let patient = db.prepare('SELECT * FROM patients WHERE LOWER(email) = ?').get(cleanEmail);

      // If new patient, auto-provision ABHA and UHID profile
      if (!patient) {
        const p1 = '91';
        const p2 = Math.floor(1000 + Math.random() * 9000);
        const p3 = Math.floor(1000 + Math.random() * 9000);
        const p4 = Math.floor(1000 + Math.random() * 9000);
        const newUhid = `${p1}-${p2}-${p3}-${p4}`;

        const username = cleanEmail.split('@')[0].replace(/[^a-z0-9]/g, '');
        const abhaAddress = `${username}.${Math.floor(100 + Math.random() * 900)}@abdm`;

        db.prepare(`
          INSERT INTO patients (
            uhid, abha_address, full_name, gender, date_of_birth, age, phone, email,
            blood_group, emergency_contact, aadhaar_masked, address, city, state, pincode,
            allergies, chronic_conditions, primary_hospital_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          newUhid,
          abhaAddress,
          googleName || 'Google User',
          'Not specified',
          '1995-01-01',
          30,
          '+91 98000 00000',
          cleanEmail,
          'O+ Positive',
          'Verified via Google Account',
          'XXXX-XXXX-0000',
          'Registered via Google Auth',
          'New Delhi',
          'Delhi',
          '110001',
          'None',
          'None',
          'hosp-1'
        );

        patient = db.prepare('SELECT * FROM patients WHERE uhid = ?').get(newUhid);
      }

      return res.json({
        user: {
          id: patient.uhid,
          uhid: patient.uhid,
          name: patient.full_name,
          email: patient.email,
          phone: patient.phone,
          role: 'patient',
          blood_group: patient.blood_group,
          primary_hospital_id: patient.primary_hospital_id,
          photo_url: googlePhoto
        },
        token: 'medilink-google-token-' + Date.now()
      });
    }

    // 3. If staff role and user does not exist yet, provision staff role
    if (!user) {
      const newStaffId = 'user-g-' + Date.now().toString(36);
      db.prepare(`
        INSERT INTO users (id, hospital_id, name, email, role, specialization, qualification, reg_number, opd_room)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        newStaffId,
        'hosp-1',
        googleName || 'Google User',
        cleanEmail,
        selectedRole,
        selectedRole === 'doctor' ? 'General Medicine' : selectedRole,
        'Google Verified Healthcare Staff',
        'MED-GOOG-' + Date.now().toString().slice(-5),
        'OPD-101'
      );
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(newStaffId);
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role || selectedRole,
        specialization: user.specialization,
        hospital_id: user.hospital_id,
        opd_room: user.opd_room,
        photo_url: googlePhoto
      },
      token: 'medilink-google-token-' + Date.now()
    });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Failed to authenticate with Google' });
  }
});

// Demo accounts endpoint for reference
router.get('/demo-accounts', (req, res) => {
  res.json(DEMO_ACCOUNTS);
});

export default router;

