import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Get list of all doctors
router.get('/', (req, res) => {
  try {
    const { hospital_id, specialization } = req.query;
    let query = `
      SELECT u.id, u.name, u.email, u.phone, u.specialization, u.qualification,
             u.reg_number, u.opd_room, u.is_available, h.name as hospital_name
      FROM users u
      LEFT JOIN hospitals h ON u.hospital_id = h.id
      WHERE u.role = 'doctor'
    `;
    const params = [];

    if (hospital_id) {
      query += ` AND u.hospital_id = ?`;
      params.push(hospital_id);
    }
    if (specialization) {
      query += ` AND u.specialization = ?`;
      params.push(specialization);
    }

    const doctors = db.prepare(query).all(...params);
    res.json(doctors);
  } catch (err) {
    console.error('Error fetching doctors:', err);
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

// Get doctor's OPD queue & stats
router.get('/:doctorId/queue', (req, res) => {
  try {
    const { doctorId } = req.params;
    const todayStr = new Date().toISOString().split('T')[0];

    const queue = db.prepare(`
      SELECT a.*, p.full_name as patient_name, p.gender, p.age, p.phone as patient_phone,
             p.blood_group, p.allergies, p.chronic_conditions
      FROM appointments a
      JOIN patients p ON a.uhid = p.uhid
      WHERE a.doctor_id = ? AND a.appointment_date = ?
      ORDER BY 
        CASE a.priority 
          WHEN 'Emergency' THEN 1 
          WHEN 'Urgent' THEN 2 
          ELSE 3 
        END,
        a.created_at ASC
    `).all(doctorId, todayStr);

    const stats = {
      total_today: queue.length,
      waiting: queue.filter(q => q.status === 'Waiting').length,
      in_consultation: queue.filter(q => q.status === 'In-Consultation').length,
      completed: queue.filter(q => q.status === 'Completed').length
    };

    res.json({ queue, stats });
  } catch (err) {
    console.error('Error fetching doctor queue:', err);
    res.status(500).json({ error: 'Failed to fetch doctor queue' });
  }
});

export default router;
