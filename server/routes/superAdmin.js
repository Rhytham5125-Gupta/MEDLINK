import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Nationwide platform analytics
router.get('/analytics', (req, res) => {
  try {
    const totalHospitals = db.prepare('SELECT count(*) as count FROM hospitals').get().count;
    const totalPatients = db.prepare('SELECT count(*) as count FROM patients').get().count;
    const totalDoctors = db.prepare("SELECT count(*) as count FROM users WHERE role = 'doctor'").get().count;
    const totalAppointments = db.prepare('SELECT count(*) as count FROM appointments').get().count;
    const totalPrescriptions = db.prepare('SELECT count(*) as count FROM prescriptions').get().count;
    const totalLabOrders = db.prepare('SELECT count(*) as count FROM lab_orders').get().count;
    const totalDispensed = db.prepare('SELECT count(*) as count FROM pharmacy_dispense_logs').get().count;

    // Hospitals by State
    const hospitalsByState = db.prepare(`
      SELECT state, count(*) as count 
      FROM hospitals 
      GROUP BY state 
      ORDER BY count DESC
    `).all();

    // Top Diagnoses / Disease Surveillance
    const topDiagnoses = db.prepare(`
      SELECT diagnosis, count(*) as count 
      FROM consultations 
      GROUP BY diagnosis 
      ORDER BY count DESC 
      LIMIT 6
    `).all();

    // Recent Audit Logs across India
    const auditLogs = db.prepare(`
      SELECT * FROM audit_logs 
      ORDER BY timestamp DESC 
      LIMIT 15
    `).all();

    res.json({
      summary: {
        total_hospitals: totalHospitals,
        total_patients: totalPatients,
        total_doctors: totalDoctors,
        total_appointments: totalAppointments,
        total_prescriptions: totalPrescriptions,
        total_lab_orders: totalLabOrders,
        total_dispensed: totalDispensed,
        platform_uptime: '99.98%',
        abdm_compliance: 'ABDM-M3 Certified'
      },
      hospitals_by_state: hospitalsByState,
      top_diagnoses: topDiagnoses,
      audit_logs: auditLogs
    });
  } catch (err) {
    console.error('Error fetching super admin analytics:', err);
    res.status(500).json({ error: 'Failed to fetch platform analytics' });
  }
});

// Get all hospitals across India
router.get('/hospitals', (req, res) => {
  try {
    const hospitals = db.prepare(`
      SELECT h.*, 
        (SELECT count(*) FROM users WHERE hospital_id = h.id AND role = 'doctor') as doctor_count,
        (SELECT count(*) FROM appointments WHERE hospital_id = h.id) as appointment_count
      FROM hospitals h
      ORDER BY h.name ASC
    `).all();

    res.json(hospitals);
  } catch (err) {
    console.error('Error fetching hospitals:', err);
    res.status(500).json({ error: 'Failed to fetch hospitals' });
  }
});

// Onboard new hospital into MediLink national network
router.post('/hospitals', (req, res) => {
  try {
    const {
      name,
      code,
      category,
      state,
      city,
      address,
      contact_phone,
      contact_email,
      total_beds
    } = req.body;

    if (!name || !code || !state || !city) {
      return res.status(400).json({ error: 'Hospital name, code, state, and city are required' });
    }

    const id = 'hosp-' + Date.now();
    const abdm_facility_id = `IN-${state.substring(0, 2).toUpperCase()}-${code.toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    db.prepare(`
      INSERT INTO hospitals (
        id, name, code, category, state, city, address, contact_phone, contact_email, abdm_facility_id, total_beds
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      code,
      category || 'Multispeciality Hospital',
      state,
      city,
      address || '',
      contact_phone || '',
      contact_email || '',
      abdm_facility_id,
      total_beds || 150
    );

    // Audit Log
    db.prepare(`
      INSERT INTO audit_logs (id, actor_role, action, details)
      VALUES (?, ?, ?, ?)
    `).run(
      'aud-' + Date.now(),
      'super_admin',
      'HOSPITAL_ONBOARDED',
      `Onboarded new hospital ${name} (${city}, ${state}) with ABDM Facility ID ${abdm_facility_id}`
    );

    res.status(201).json({ success: true, message: 'Hospital onboarded successfully', id, abdm_facility_id });
  } catch (err) {
    console.error('Error onboarding hospital:', err);
    res.status(500).json({ error: 'Failed to onboard hospital' });
  }
});

// Central Patient Registry search (All-India)
router.get('/registry', (req, res) => {
  try {
    const { q, state, blood_group } = req.query;
    let query = `
      SELECT p.*, h.name as primary_hospital_name,
        (SELECT count(*) FROM appointments WHERE uhid = p.uhid) as total_visits,
        (SELECT count(*) FROM prescriptions WHERE uhid = p.uhid) as total_prescriptions,
        (SELECT count(*) FROM lab_orders WHERE uhid = p.uhid) as total_lab_tests
      FROM patients p
      LEFT JOIN hospitals h ON p.primary_hospital_id = h.id
      WHERE 1=1
    `;
    const params = [];

    if (q) {
      query += ` AND (p.uhid LIKE ? OR p.phone LIKE ? OR p.full_name LIKE ? OR p.abha_address LIKE ?)`;
      const search = `%${q}%`;
      params.push(search, search, search, search);
    }
    if (state) {
      query += ` AND p.state = ?`;
      params.push(state);
    }
    if (blood_group) {
      query += ` AND p.blood_group = ?`;
      params.push(blood_group);
    }

    query += ` ORDER BY p.created_at DESC LIMIT 50`;

    const registry = db.prepare(query).all(...params);
    res.json(registry);
  } catch (err) {
    console.error('Error fetching central registry:', err);
    res.status(500).json({ error: 'Failed to fetch central registry' });
  }
});

export default router;
