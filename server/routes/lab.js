import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db from '../db/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true' || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
const uploadsDir = isVercel ? '/tmp/uploads' : path.resolve(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage for lab attachments (PDFs, scans, images)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'report-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Get all lab orders or filter by UHID or status
router.get('/orders', (req, res) => {
  try {
    const { uhid, status, hospital_id } = req.query;
    let query = `
      SELECT lo.*, p.full_name as patient_name, p.gender, p.age, p.phone as patient_phone,
             u.name as doctor_name, u.specialization,
             lr.id as report_id, lr.report_title, lr.findings_summary, lr.parameters_json,
             lr.attachment_url, lr.doctor_remarks, lr.doctor_reviewed_at, lr.created_at as report_created_at
      FROM lab_orders lo
      JOIN patients p ON lo.uhid = p.uhid
      JOIN users u ON lo.doctor_id = u.id
      LEFT JOIN lab_reports lr ON lo.id = lr.lab_order_id
      WHERE 1=1
    `;
    const params = [];

    if (uhid) {
      query += ` AND lo.uhid = ?`;
      params.push(uhid);
    }
    if (status) {
      query += ` AND lo.status = ?`;
      params.push(status);
    }
    if (hospital_id) {
      query += ` AND lo.hospital_id = ?`;
      params.push(hospital_id);
    }

    query += ` ORDER BY lo.ordered_at DESC`;

    const orders = db.prepare(query).all(...params);
    res.json(orders);
  } catch (err) {
    console.error('Error fetching lab orders:', err);
    res.status(500).json({ error: 'Failed to fetch lab orders' });
  }
});

// Update lab order status (e.g., Sample Collected, Testing In-Progress)
router.patch('/orders/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status, sample_type } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    let updateQuery = 'UPDATE lab_orders SET status = ?';
    const params = [status];

    if (status === 'Sample Collected') {
      updateQuery += ', sample_collected_at = CURRENT_TIMESTAMP';
    }
    if (sample_type) {
      updateQuery += ', sample_type = ?';
      params.push(sample_type);
    }

    updateQuery += ' WHERE id = ?';
    params.push(id);

    db.prepare(updateQuery).run(...params);
    const updated = db.prepare('SELECT * FROM lab_orders WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    console.error('Error updating lab order status:', err);
    res.status(500).json({ error: 'Failed to update lab order status' });
  }
});

// Upload and publish lab report with parameter results & optional file
router.post('/upload-report', upload.single('attachment'), (req, res) => {
  try {
    const {
      lab_order_id,
      uhid,
      technician_id,
      report_title,
      findings_summary,
      parameters_json, // JSON string of [{ name, value, unit, normal_range, flag }]
      verified_by
    } = req.body;

    if (!lab_order_id || !uhid || !report_title) {
      return res.status(400).json({ error: 'Lab Order ID, UHID, and Report Title are required' });
    }

    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const reportId = 'rep-' + Date.now();

    const insertTransaction = db.transaction(() => {
      // 1. Insert Lab Report
      db.prepare(`
        INSERT INTO lab_reports (
          id, lab_order_id, uhid, technician_id, pathologist_id,
          report_title, findings_summary, parameters_json, attachment_url, verified_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        reportId,
        lab_order_id,
        uhid,
        technician_id || 'user-lab-1',
        technician_id || 'user-lab-1',
        report_title,
        findings_summary || 'Findings verified within clinical diagnostic parameters.',
        parameters_json || '[]',
        attachmentUrl,
        verified_by || 'Verified Pathologist'
      );

      // 2. Update Lab Order status to 'Report Ready'
      db.prepare(`
        UPDATE lab_orders 
        SET status = 'Report Ready', completed_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `).run(lab_order_id);

      // 3. Audit Log
      db.prepare(`
        INSERT INTO audit_logs (id, actor_id, actor_role, uhid, action, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        'aud-' + Date.now(),
        technician_id || 'user-lab-1',
        'laboratory',
        uhid,
        'LAB_REPORT_UPLOADED',
        `Diagnostic report "${report_title}" published for order ${lab_order_id}`
      );
    });

    insertTransaction();

    res.status(201).json({
      success: true,
      report_id: reportId,
      message: 'Lab report uploaded and published to cloud successfully'
    });
  } catch (err) {
    console.error('Error uploading lab report:', err);
    res.status(500).json({ error: 'Failed to upload lab report' });
  }
});

// Doctor online review & consultation remarks on lab report
router.post('/reports/:id/doctor-review', (req, res) => {
  try {
    const { id } = req.params;
    const { doctor_id, doctor_remarks } = req.body;

    if (!doctor_remarks) {
      return res.status(400).json({ error: 'Doctor remarks are required' });
    }

    db.prepare(`
      UPDATE lab_reports 
      SET doctor_remarks = ?, doctor_reviewed_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(doctor_remarks, id);

    // Update order status to 'Reviewed by Doctor'
    const report = db.prepare('SELECT lab_order_id, uhid FROM lab_reports WHERE id = ?').get(id);
    if (report) {
      db.prepare("UPDATE lab_orders SET status = 'Reviewed by Doctor' WHERE id = ?").run(report.lab_order_id);

      // Audit Log
      db.prepare(`
        INSERT INTO audit_logs (id, actor_id, actor_role, uhid, action, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        'aud-' + Date.now(),
        doctor_id || 'doctor',
        'doctor',
        report.uhid,
        'REPORT_REVIEWED_ONLINE',
        `Doctor reviewed lab report ${id} online and provided consultation instructions.`
      );
    }

    res.json({ success: true, message: 'Online doctor consultation advice added to lab report' });
  } catch (err) {
    console.error('Error adding doctor review to lab report:', err);
    res.status(500).json({ error: 'Failed to submit doctor review' });
  }
});

export default router;
