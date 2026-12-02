import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Role-based mock credentials / directory
const DEMO_ACCOUNTS = [
  { role: 'reception', email: 'reception.aiims@medilink.in', name: 'Priya Verma', hospital_id: 'hosp-1' },
  { role: 'doctor', email: 'dr.rajesh@aiims.edu', name: 'Dr. Rajesh Sharma', hospital_id: 'hosp-1', id: 'user-doc-1' },
  { role: 'patient', email: 'rahul.sharma@gmail.com', abha_address: 'rahul.sharma@abdm', name: 'Rahul Sharma', uhid: '91-4521-8890-1234' },
  { role: 'pharmacy', email: 'pharmacy.aiims@medilink.in', name: 'Amit Patel', hospital_id: 'hosp-1' },
  { role: 'laboratory', email: 'lab.aiims@medilink.in', name: 'Dr. Vikram Rao', hospital_id: 'hosp-1' },
  { role: 'nurse', email: 'nurse.aiims@medilink.in', name: 'Sister Meera Nair', hospital_id: 'hosp-1' },
  { role: 'hospital_admin', email: 'admin.aiims@medilink.in', name: 'Dr. Sanjeev Kapoor', hospital_id: 'hosp-1' },
  { role: 'super_admin', email: 'superadmin@medilink.in', name: 'Neha Gupta', hospital_id: null }
];

function formatPatientUser(patient, extra = {}) {
  return {
    id: patient.uhid,
    uhid: patient.uhid,
    abha_address: patient.abha_address,
    name: patient.full_name,
    email: patient.email,
    phone: patient.phone,
    role: 'patient',
    blood_group: patient.blood_group,
    primary_hospital_id: patient.primary_hospital_id,
    ...extra
  };
}

function formatStaffUser(user, fallbackRole, extra = {}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role || fallbackRole,
    specialization: user.specialization,
    hospital_id: user.hospital_id,
    opd_room: user.opd_room,
    reg_number: user.reg_number,
    ...extra
  };
}

function isValidStaffPassword(user, password) {
  if (typeof password !== 'string' || !password.trim()) return false;
  const trimmed = password.trim();
  if (user.password_hash === 'hashed_default_pwd') {
    return trimmed === 'password123';
  }
  return trimmed === user.password_hash;
}

// Login endpoint
router.post('/login', (req, res) => {
  try {
    const { email, password, role, uhid } = req.body;
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanUhid = typeof uhid === 'string' ? uhid.trim() : '';

    // 1. Patient login (accepts 14-digit UHID, ABHA address, or registered email)
    if (role === 'patient' || cleanUhid) {
      const identifier = cleanUhid || cleanEmail;
      let patient = null;

      if (identifier) {
        patient = db.prepare(`
          SELECT * FROM patients
          WHERE uhid = ?
             OR LOWER(abha_address) = LOWER(?)
             OR (email IS NOT NULL AND email != '' AND LOWER(email) = LOWER(?))
          LIMIT 1
        `).get(identifier, identifier, identifier);

        if (!patient) {
          return res.status(401).json({ error: 'Invalid UHID, ABHA address, or registered email.' });
        }
      } else if (role === 'patient') {
        // Quick portal switch without explicit identifier
        patient = db.prepare('SELECT * FROM patients ORDER BY created_at ASC LIMIT 1').get();
      }

      if (!patient) {
        return res.status(401).json({ error: 'Invalid patient login credentials.' });
      }

      return res.json({
        user: formatPatientUser(patient),
        token: 'medilink-token-' + Date.now()
      });
    }

    // 2. Staff login with explicit email & password
    if (cleanEmail) {
      const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(cleanEmail);
      const roleMatches = user && (!role || user.role === role || user.role === 'super_admin');

      if (!user || !roleMatches || !isValidStaffPassword(user, password)) {
        return res.status(401).json({ error: 'Invalid email or password for this portal.' });
      }

      return res.json({
        user: formatStaffUser(user, role),
        token: 'medilink-token-' + Date.now()
      });
    }

    // 3. Quick role-switch login (used by ProtectedRoute portal switcher when no email is supplied)
    if (role) {
      const user = db.prepare('SELECT * FROM users WHERE role = ? LIMIT 1').get(role);
      if (user) {
        return res.json({
          user: formatStaffUser(user, role),
          token: 'medilink-token-' + Date.now()
        });
      }
    }

    return res.status(401).json({ error: 'Invalid login credentials' });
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

