import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Get hospital overview stats
router.get('/stats', (req, res) => {
  try {
    const { hospital_id } = req.query;
    const resolvedHospital = hospital_id || 'hosp-1';

    const hospital = db.prepare('SELECT * FROM hospitals WHERE id = ?').get(resolvedHospital);
    const totalPatients = db.prepare('SELECT count(*) as count FROM patients WHERE primary_hospital_id = ?').get(resolvedHospital);
    const totalDoctors = db.prepare("SELECT count(*) as count FROM users WHERE role = 'doctor' AND hospital_id = ?").get(resolvedHospital);
    const totalAppointments = db.prepare('SELECT count(*) as count FROM appointments WHERE hospital_id = ?').get(resolvedHospital);
    const todayAppointments = db.prepare('SELECT count(*) as count FROM appointments WHERE hospital_id = ? AND appointment_date = ?').get(resolvedHospital, new Date().toISOString().split('T')[0]);
    const waitingQueue = db.prepare("SELECT count(*) as count FROM appointments WHERE hospital_id = ? AND status = 'Waiting'").get(resolvedHospital);
    const totalPrescriptions = db.prepare('SELECT count(*) as count FROM prescriptions WHERE hospital_id = ?').get(resolvedHospital);
    const totalLabOrders = db.prepare('SELECT count(*) as count FROM lab_orders WHERE hospital_id = ?').get(resolvedHospital);
    const completedLabReports = db.prepare("SELECT count(*) as count FROM lab_orders WHERE hospital_id = ? AND status = 'Report Ready'").get(resolvedHospital);
    const inventoryItems = db.prepare('SELECT count(*) as count FROM pharmacy_inventory WHERE hospital_id = ?').get(resolvedHospital);
    const lowStockItems = db.prepare('SELECT count(*) as count FROM pharmacy_inventory WHERE hospital_id = ? AND quantity_in_stock <= reorder_level').get(resolvedHospital);

    res.json({
      hospital,
      stats: {
        total_patients: totalPatients.count,
        total_doctors: totalDoctors.count,
        total_appointments: totalAppointments.count,
        today_appointments: todayAppointments.count,
        waiting_queue: waitingQueue.count,
        total_prescriptions: totalPrescriptions.count,
        total_lab_orders: totalLabOrders.count,
        completed_lab_reports: completedLabReports.count,
        inventory_items: inventoryItems.count,
        low_stock_items: lowStockItems.count
      }
    });
  } catch (err) {
    console.error('Error fetching hospital admin stats:', err);
    res.status(500).json({ error: 'Failed to fetch hospital stats' });
  }
});

// Get staff list
router.get('/staff', (req, res) => {
  try {
    const { hospital_id } = req.query;
    const resolvedHospital = hospital_id || 'hosp-1';

    const staff = db.prepare(`
      SELECT id, name, email, phone, role, specialization, qualification, reg_number, opd_room, is_available, created_at
      FROM users
      WHERE hospital_id = ?
      ORDER BY role, name ASC
    `).all(resolvedHospital);

    res.json(staff);
  } catch (err) {
    console.error('Error fetching staff:', err);
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

// Add staff member / doctor
router.post('/staff', (req, res) => {
  try {
    const {
      hospital_id,
      name,
      email,
      phone,
      role,
      specialization,
      qualification,
      reg_number,
      opd_room
    } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ error: 'Name, email, and role are required' });
    }

    const id = 'user-' + role.substring(0, 3) + '-' + Date.now();
    db.prepare(`
      INSERT INTO users (
        id, hospital_id, name, email, phone, role, specialization, qualification, reg_number, opd_room
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      hospital_id || 'hosp-1',
      name,
      email,
      phone || '',
      role,
      specialization || '',
      qualification || '',
      reg_number || '',
      opd_room || 'Room 1'
    );

    res.status(201).json({ success: true, message: 'Staff member added successfully', id });
  } catch (err) {
    console.error('Error adding staff member:', err);
    res.status(500).json({ error: 'Failed to add staff member' });
  }
});

export default router;
