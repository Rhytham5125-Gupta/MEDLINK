import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Get active prescriptions pending dispensing (or filter by patient UHID)
router.get('/prescriptions', (req, res) => {
  try {
    const { uhid, status } = req.query;

    let query = `
      SELECT p.*, pt.full_name as patient_name, pt.age, pt.gender, pt.phone as patient_phone,
             u.name as doctor_name, u.specialization, h.name as hospital_name
      FROM prescriptions p
      JOIN patients pt ON p.uhid = pt.uhid
      JOIN users u ON p.doctor_id = u.id
      JOIN hospitals h ON p.hospital_id = h.id
      WHERE 1=1
    `;
    const params = [];

    if (uhid) {
      query += ` AND p.uhid = ?`;
      params.push(uhid);
    }
    if (status) {
      query += ` AND p.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY p.prescription_date DESC`;

    const prescriptions = db.prepare(query).all(...params);

    const fullList = prescriptions.map(p => {
      const items = db.prepare('SELECT * FROM prescription_items WHERE prescription_id = ?').all(p.id);
      return { ...p, items };
    });

    res.json(fullList);
  } catch (err) {
    console.error('Error fetching pharmacy prescriptions:', err);
    res.status(500).json({ error: 'Failed to fetch prescriptions' });
  }
});

// Get pharmacy inventory
router.get('/inventory', (req, res) => {
  try {
    const { hospital_id } = req.query;
    let query = `SELECT * FROM pharmacy_inventory WHERE 1=1`;
    const params = [];

    if (hospital_id) {
      query += ` AND hospital_id = ?`;
      params.push(hospital_id);
    }

    query += ` ORDER BY medicine_name ASC`;
    const inventory = db.prepare(query).all(...params);
    res.json(inventory);
  } catch (err) {
    console.error('Error fetching inventory:', err);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

// Dispense prescription medicines
router.post('/dispense', (req, res) => {
  try {
    const {
      prescription_id,
      uhid,
      pharmacist_id,
      hospital_id,
      items_dispensed, // array of { item_id, quantity_dispensed, inventory_id }
      payment_mode
    } = req.body;

    if (!prescription_id || !Array.isArray(items_dispensed) || items_dispensed.length === 0) {
      return res.status(400).json({ error: 'Prescription ID and items to dispense are required' });
    }

    const resolvedHospital = hospital_id || 'hosp-1';
    let totalBill = 0;

    const dispenseTx = db.transaction(() => {
      for (const item of items_dispensed) {
        // Update prescription item
        db.prepare(`
          UPDATE prescription_items 
          SET quantity_dispensed = quantity_dispensed + ?, dispense_status = 'Dispensed'
          WHERE id = ?
        `).run(item.quantity_dispensed, item.item_id);

        // Deduct from inventory if inventory item matched
        if (item.inventory_id) {
          const inv = db.prepare('SELECT * FROM pharmacy_inventory WHERE id = ?').get(item.inventory_id);
          if (inv) {
            const newQty = Math.max(0, inv.quantity_in_stock - item.quantity_dispensed);
            db.prepare('UPDATE pharmacy_inventory SET quantity_in_stock = ? WHERE id = ?').run(newQty, item.inventory_id);
            totalBill += (inv.unit_price * item.quantity_dispensed);
          }
        }
      }

      // Check if all items in prescription are dispensed
      const pendingItems = db.prepare(`
        SELECT count(*) as count FROM prescription_items 
        WHERE prescription_id = ? AND dispense_status != 'Dispensed'
      `).get(prescription_id);

      const newPrescriptionStatus = (pendingItems.count === 0) ? 'Dispensed' : 'Partially Dispensed';
      db.prepare('UPDATE prescriptions SET status = ? WHERE id = ?').run(newPrescriptionStatus, prescription_id);

      // Create dispense log
      const logId = 'disp-' + Date.now();
      db.prepare(`
        INSERT INTO pharmacy_dispense_logs (
          id, hospital_id, prescription_id, uhid, pharmacist_id, total_amount, payment_mode
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        logId,
        resolvedHospital,
        prescription_id,
        uhid,
        pharmacist_id || 'user-pharma-1',
        totalBill || 120.00,
        payment_mode || 'Cash/Govt Scheme'
      );

      // Audit Log
      db.prepare(`
        INSERT INTO audit_logs (id, actor_id, actor_role, uhid, action, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        'aud-' + Date.now(),
        pharmacist_id || 'pharmacy',
        'pharmacy',
        uhid,
        'PRESCRIPTION_DISPENSED',
        `Dispensed prescription ${prescription_id} with total bill ₹${totalBill.toFixed(2)}`
      );
    });

    dispenseTx();

    res.json({
      success: true,
      message: 'Medicines dispensed and inventory updated successfully',
      total_bill: totalBill
    });
  } catch (err) {
    console.error('Error dispensing prescription:', err);
    res.status(500).json({ error: 'Failed to dispense prescription' });
  }
});

// Add new stock to inventory
router.post('/inventory/add', (req, res) => {
  try {
    const {
      hospital_id,
      medicine_name,
      generic_name,
      batch_number,
      dosage_form,
      strength,
      quantity_in_stock,
      unit_price,
      expiry_date,
      manufacturer
    } = req.body;

    if (!medicine_name || !batch_number || !quantity_in_stock) {
      return res.status(400).json({ error: 'Medicine name, batch number, and quantity are required' });
    }

    const id = 'stk-' + Date.now();
    db.prepare(`
      INSERT INTO pharmacy_inventory (
        id, hospital_id, medicine_name, generic_name, batch_number,
        dosage_form, strength, quantity_in_stock, unit_price, expiry_date, manufacturer
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      hospital_id || 'hosp-1',
      medicine_name,
      generic_name || medicine_name,
      batch_number,
      dosage_form || 'Tablet',
      strength || '',
      quantity_in_stock,
      unit_price || 10.0,
      expiry_date || '2028-12-31',
      manufacturer || 'Generic Pharma'
    );

    res.status(201).json({ success: true, message: 'Stock added successfully' });
  } catch (err) {
    console.error('Error adding stock:', err);
    res.status(500).json({ error: 'Failed to add stock' });
  }
});

export default router;
