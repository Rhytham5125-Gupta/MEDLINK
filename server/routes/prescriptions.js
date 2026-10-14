import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Get prescription by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const prescription = db.prepare(`
      SELECT p.*, pt.full_name as patient_name, pt.age, pt.gender, pt.phone as patient_phone, pt.allergies,
             u.name as doctor_name, u.qualification, u.reg_number, u.specialization,
             h.name as hospital_name, h.address as hospital_address, h.contact_phone as hospital_phone
      FROM prescriptions p
      JOIN patients pt ON p.uhid = pt.uhid
      JOIN users u ON p.doctor_id = u.id
      JOIN hospitals h ON p.hospital_id = h.id
      WHERE p.id = ?
    `).get(id);

    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    const items = db.prepare('SELECT * FROM prescription_items WHERE prescription_id = ?').all(id);
    const consultation = prescription.consultation_id 
      ? db.prepare('SELECT * FROM consultations WHERE id = ?').get(prescription.consultation_id)
      : null;

    res.json({ ...prescription, items, consultation });
  } catch (err) {
    console.error('Error fetching prescription:', err);
    res.status(500).json({ error: 'Failed to fetch prescription' });
  }
});

// Create full digital consultation & e-prescription
router.post('/create', (req, res) => {
  try {
    const {
      appointment_id,
      uhid,
      doctor_id,
      hospital_id,
      vitals,
      chief_complaints,
      clinical_findings,
      diagnosis,
      doctor_notes,
      follow_up_date,
      diet_instructions,
      general_advice,
      handwritten_image_data, // Base64 stylus canvas drawing from Doctor's tablet
      medicines, // array of { medicine_name, dosage_form, dosage_strength, frequency, timing, duration_days, quantity_prescribed, special_notes }
      lab_tests // optional array of { test_name, test_category, clinical_indication, urgency }
    } = req.body;

    if (!uhid || !doctor_id || !diagnosis) {
      return res.status(400).json({ error: 'UHID, Doctor ID, and Diagnosis are required' });
    }

    const resolvedHospital = hospital_id || 'hosp-1';
    const consultationId = 'con-' + Date.now();
    const prescriptionId = 'rx-' + Date.now();

    const insertTransaction = db.transaction(() => {
      // 1. Insert Consultation
      db.prepare(`
        INSERT INTO consultations (
          id, appointment_id, uhid, doctor_id, hospital_id,
          vitals_bp, vitals_pulse, vitals_spo2, vitals_temp, vitals_weight,
          chief_complaints, clinical_findings, diagnosis, doctor_notes, follow_up_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        consultationId,
        appointment_id || null,
        uhid,
        doctor_id,
        resolvedHospital,
        vitals?.bp || null,
        vitals?.pulse || null,
        vitals?.spo2 || null,
        vitals?.temp || null,
        vitals?.weight || null,
        chief_complaints || '',
        clinical_findings || '',
        diagnosis,
        doctor_notes || '',
        follow_up_date || ''
      );

      // 2. Insert Prescription Header
      db.prepare(`
        INSERT INTO prescriptions (
          id, consultation_id, uhid, doctor_id, hospital_id,
          diet_instructions, general_advice, handwritten_image_data, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        prescriptionId,
        consultationId,
        uhid,
        doctor_id,
        resolvedHospital,
        diet_instructions || '',
        general_advice || '',
        handwritten_image_data || null,
        'Active'
      );

      // 3. Insert Prescription Items
      if (Array.isArray(medicines) && medicines.length > 0) {
        const insertItem = db.prepare(`
          INSERT INTO prescription_items (
            id, prescription_id, medicine_name, dosage_form, dosage_strength,
            frequency, timing, duration_days, quantity_prescribed, quantity_dispensed,
            dispense_status, special_notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        medicines.forEach((med, idx) => {
          insertItem.run(
            `rxitem-${Date.now()}-${idx}`,
            prescriptionId,
            med.medicine_name,
            med.dosage_form || 'Tablet',
            med.dosage_strength || '',
            med.frequency || '1-0-1',
            med.timing || 'After Food',
            med.duration_days || 5,
            med.quantity_prescribed || 10,
            0,
            'Pending',
            med.special_notes || ''
          );
        });
      }

      // 4. Insert Lab Orders if requested during consultation
      if (Array.isArray(lab_tests) && lab_tests.length > 0) {
        const insertLab = db.prepare(`
          INSERT INTO lab_orders (
            id, uhid, doctor_id, hospital_id, consultation_id,
            test_name, test_category, clinical_indication, urgency, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        lab_tests.forEach((lt, idx) => {
          insertLab.run(
            `lab-ord-${Date.now()}-${idx}`,
            uhid,
            doctor_id,
            resolvedHospital,
            consultationId,
            lt.test_name,
            lt.test_category || 'Pathology',
            lt.clinical_indication || diagnosis,
            lt.urgency || 'Routine',
            'Prescribed'
          );
        });
      }

      // 5. Update appointment status to Completed or Referred to Lab
      if (appointment_id) {
        const nextStatus = (lab_tests && lab_tests.length > 0) ? 'Referred to Lab' : 'Completed';
        db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(nextStatus, appointment_id);
      }

      // 6. Audit Log
      db.prepare(`
        INSERT INTO audit_logs (id, actor_id, actor_role, uhid, action, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        'aud-' + Date.now(),
        doctor_id,
        'doctor',
        uhid,
        'PRESCRIPTION_CREATED',
        `Doctor issued prescription ${prescriptionId} with ${medicines?.length || 0} medications and ${lab_tests?.length || 0} lab tests.`
      );
    });

    insertTransaction();

    res.status(201).json({
      success: true,
      prescription_id: prescriptionId,
      consultation_id: consultationId,
      message: 'Paperless consultation saved and e-prescription generated successfully'
    });
  } catch (err) {
    console.error('Error creating consultation & prescription:', err);
    res.status(500).json({ error: 'Failed to create consultation and prescription' });
  }
});

export default router;
