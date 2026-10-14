import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Helper to generate OPD token (e.g., OPD-GEN-105)
function generateToken(dept) {
  const prefix = dept ? dept.substring(0, 3).toUpperCase() : 'OPD';
  const count = db.prepare('SELECT count(*) as count FROM appointments').get().count + 101;
  return `OPD-${prefix}-${count}`;
}

// Get appointments with filters
router.get('/', (req, res) => {
  try {
    const { hospital_id, doctor_id, date, status, uhid } = req.query;

    let query = `
      SELECT a.*, p.full_name as patient_name, p.gender, p.age, p.phone as patient_phone,
             u.name as doctor_name, u.specialization, h.name as hospital_name
      FROM appointments a
      JOIN patients p ON a.uhid = p.uhid
      JOIN users u ON a.doctor_id = u.id
      JOIN hospitals h ON a.hospital_id = h.id
      WHERE 1=1
    `;
    const params = [];

    if (hospital_id) {
      query += ` AND a.hospital_id = ?`;
      params.push(hospital_id);
    }
    if (doctor_id) {
      query += ` AND a.doctor_id = ?`;
      params.push(doctor_id);
    }
    if (date) {
      query += ` AND a.appointment_date = ?`;
      params.push(date);
    }
    if (status) {
      query += ` AND a.status = ?`;
      params.push(status);
    }
    if (uhid) {
      query += ` AND a.uhid = ?`;
      params.push(uhid);
    }

    query += ` ORDER BY a.created_at DESC`;

    const appointments = db.prepare(query).all(...params);
    res.json(appointments);
  } catch (err) {
    console.error('Error fetching appointments:', err);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Book appointment & allot doctor with OPD token
router.post('/book', (req, res) => {
  try {
    const {
      uhid,
      hospital_id,
      doctor_id,
      department,
      appointment_date,
      appointment_time,
      symptoms,
      priority,
      booked_by
    } = req.body;

    if (!uhid || !doctor_id) {
      return res.status(400).json({ error: 'Patient UHID and Doctor selection are required' });
    }

    // Check if patient exists
    const patient = db.prepare('SELECT * FROM patients WHERE uhid = ?').get(uhid);
    if (!patient) {
      return res.status(404).json({ error: 'Patient UHID not found' });
    }

    const doctor = db.prepare('SELECT * FROM users WHERE id = ?').get(doctor_id);
    const resolvedDept = department || (doctor ? doctor.specialization : 'General Medicine');
    const resolvedHospital = hospital_id || (doctor ? doctor.hospital_id : 'hosp-1');

    const id = 'apt-' + Date.now();
    const token_number = generateToken(resolvedDept);
    const aptDate = appointment_date || new Date().toISOString().split('T')[0];
    const aptTime = appointment_time || 'Immediate OPD';

    const insert = db.prepare(`
      INSERT INTO appointments (
        id, token_number, uhid, hospital_id, doctor_id, department,
        appointment_date, appointment_time, status, symptoms, priority, booked_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(
      id,
      token_number,
      uhid,
      resolvedHospital,
      doctor_id,
      resolvedDept,
      aptDate,
      aptTime,
      'Waiting',
      symptoms || 'General Checkup',
      priority || 'Normal',
      booked_by || 'reception'
    );

    const created = db.prepare(`
      SELECT a.*, p.full_name as patient_name, u.name as doctor_name
      FROM appointments a
      JOIN patients p ON a.uhid = p.uhid
      JOIN users u ON a.doctor_id = u.id
      WHERE a.id = ?
    `).get(id);

    res.status(201).json(created);
  } catch (err) {
    console.error('Error booking appointment:', err);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

// Update appointment status (e.g. Waiting -> In-Consultation -> Completed)
router.patch('/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
    const updated = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    console.error('Error updating appointment status:', err);
    res.status(500).json({ error: 'Failed to update appointment' });
  }
});

export default router;
