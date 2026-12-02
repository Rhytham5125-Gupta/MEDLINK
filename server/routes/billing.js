import express from 'express';
import crypto from 'crypto';
import db from '../db/database.js';

const router = express.Router();

const DEMO_RAZORPAY_TEST_KEY = 'rzp_test_MediLinkDemo01';

function getRazorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const hasLiveTestKeys = Boolean(
    keyId &&
    keySecret &&
    keyId.startsWith('rzp_') &&
    !keyId.includes('your-razorpay') &&
    !keySecret.includes('your-razorpay')
  );
  return {
    keyId: hasLiveTestKeys ? keyId : DEMO_RAZORPAY_TEST_KEY,
    keySecret,
    hasLiveTestKeys
  };
}

function enrichBillRow(bill) {
  if (!bill) return null;
  let items = [];
  try {
    items = bill.items_json ? JSON.parse(bill.items_json) : [];
  } catch {
    items = [];
  }
  return { ...bill, items };
}

function getFullBillById(id) {
  const row = db.prepare(`
    SELECT b.*,
           p.full_name as patient_name, p.phone as patient_phone, p.email as patient_email,
           p.age, p.gender, p.abha_address,
           h.name as hospital_name, h.address as hospital_address, h.contact_phone as hospital_phone,
           u.name as nurse_name, u.opd_room as nursing_station
    FROM patient_bills b
    JOIN patients p ON b.uhid = p.uhid
    JOIN hospitals h ON b.hospital_id = h.id
    LEFT JOIN users u ON b.nurse_id = u.id
    WHERE b.id = ?
  `).get(id);
  return enrichBillRow(row);
}

// Get Razorpay public test configuration
router.get('/razorpay-config', (req, res) => {
  const cfg = getRazorpayConfig();
  res.json({
    key_id: cfg.keyId,
    has_live_test_keys: cfg.hasLiveTestKeys,
    mode: cfg.hasLiveTestKeys ? 'razorpay_test_api' : 'razorpay_test_sandbox',
    currency: 'INR'
  });
});

// List bills by UHID, hospital_id, or status
router.get('/bills', (req, res) => {
  try {
    const { uhid, hospital_id, status } = req.query;
    let query = `
      SELECT b.*,
             p.full_name as patient_name, p.phone as patient_phone, p.email as patient_email,
             p.age, p.gender, p.abha_address,
             h.name as hospital_name, h.address as hospital_address, h.contact_phone as hospital_phone,
             u.name as nurse_name, u.opd_room as nursing_station
      FROM patient_bills b
      JOIN patients p ON b.uhid = p.uhid
      JOIN hospitals h ON b.hospital_id = h.id
      LEFT JOIN users u ON b.nurse_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (uhid) {
      query += ' AND b.uhid = ?';
      params.push(uhid.trim());
    }
    if (hospital_id) {
      query += ' AND b.hospital_id = ?';
      params.push(hospital_id);
    }
    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }

    query += ' ORDER BY b.created_at DESC';
    const bills = db.prepare(query).all(...params).map(enrichBillRow);
    res.json(bills);
  } catch (err) {
    console.error('Error fetching bills:', err);
    res.status(500).json({ error: 'Failed to fetch patient bills' });
  }
});

// Nurse/Assistant pushes treatments done & generates itemized bill
router.post('/bills', (req, res) => {
  try {
    const {
      uhid,
      hospital_id,
      nurse_id,
      appointment_id,
      treatments_summary,
      items,
      nursing_notes,
      discount,
      collect_immediately,
      payment_method
    } = req.body;

    if (!uhid || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Patient UHID and at least one treatment/service item are required' });
    }

    const patient = db.prepare('SELECT * FROM patients WHERE uhid = ?').get(uhid.trim());
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found with this UHID' });
    }

    const normalizedItems = items.map(item => {
      const qty = Math.max(1, Number(item.qty) || 1);
      const unitPrice = Math.max(0, Number(item.unit_price) || 0);
      return {
        name: String(item.name || 'Nursing Procedure').trim(),
        category: String(item.category || 'Treatment').trim(),
        qty,
        unit_price: unitPrice,
        total: Number((qty * unitPrice).toFixed(2))
      };
    });

    const subtotal = Number(normalizedItems.reduce((sum, i) => sum + i.total, 0).toFixed(2));
    const safeDiscount = Math.min(subtotal, Math.max(0, Number(discount) || 0));
    const totalAmount = Number((subtotal - safeDiscount).toFixed(2));
    const summaryText = (treatments_summary && treatments_summary.trim())
      || normalizedItems.map(i => i.qty > 1 ? `${i.name} (x${i.qty})` : i.name).join(', ');

    const billId = 'bill-' + Date.now();
    const billNumber = `BILL-ML-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
    const resolvedHospital = hospital_id || patient.primary_hospital_id || 'hosp-1';
    const isPaid = Boolean(collect_immediately);
    const status = isPaid ? 'Paid' : 'Pending';
    const resolvedPaymentMethod = isPaid ? (payment_method || 'Ward UPI') : null;
    const paidAt = isPaid ? new Date().toISOString() : null;
    const wardPaymentId = isPaid ? `pay_ward_${Date.now()}` : null;

    db.transaction(() => {
      db.prepare(`
        INSERT INTO patient_bills (
          id, bill_number, uhid, hospital_id, nurse_id, appointment_id,
          treatments_summary, items_json, nursing_notes,
          subtotal, discount, total_amount, status, payment_method, razorpay_payment_id, paid_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        billId,
        billNumber,
        patient.uhid,
        resolvedHospital,
        nurse_id || 'user-nurse-1',
        appointment_id || null,
        summaryText,
        JSON.stringify(normalizedItems),
        nursing_notes || '',
        subtotal,
        safeDiscount,
        totalAmount,
        status,
        resolvedPaymentMethod,
        wardPaymentId,
        paidAt
      );

      db.prepare(`
        INSERT INTO audit_logs (id, actor_id, actor_role, uhid, action, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        'aud-' + Date.now(),
        nurse_id || 'user-nurse-1',
        'nurse',
        patient.uhid,
        'NURSE_BILL_GENERATED',
        `Nurse pushed treatments (${summaryText}) and generated ${billNumber} for ₹${totalAmount} [${status}]`
      );
    })();

    res.status(201).json(getFullBillById(billId));
  } catch (err) {
    console.error('Error generating nurse treatment bill:', err);
    res.status(500).json({ error: 'Failed to generate bill' });
  }
});

// Mark pending bill as paid at nurse station (Ward UPI / Card / Cash)
router.patch('/bills/:id/mark-paid', (req, res) => {
  try {
    const { id } = req.params;
    const { payment_method, actor_id } = req.body;
    const bill = db.prepare('SELECT * FROM patient_bills WHERE id = ?').get(id);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    if (bill.status === 'Paid') {
      return res.json(getFullBillById(id));
    }

    const method = payment_method || 'Ward UPI';
    const paymentRef = `pay_ward_${Date.now()}`;
    const paidAt = new Date().toISOString();

    db.transaction(() => {
      db.prepare(`
        UPDATE patient_bills
        SET status = 'Paid', payment_method = ?, razorpay_payment_id = ?, paid_at = ?
        WHERE id = ?
      `).run(method, paymentRef, paidAt, id);

      db.prepare(`
        INSERT INTO audit_logs (id, actor_id, actor_role, uhid, action, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        'aud-' + Date.now(),
        actor_id || 'user-nurse-1',
        'nurse',
        bill.uhid,
        'BILL_COLLECTED_AT_WARD',
        `Collected ₹${bill.total_amount} for ${bill.bill_number} via ${method}`
      );
    })();

    res.json(getFullBillById(id));
  } catch (err) {
    console.error('Error marking bill paid:', err);
    res.status(500).json({ error: 'Failed to update bill payment status' });
  }
});

// Create Razorpay Test API Order for Patient Portal payment
router.post('/razorpay/create-order', async (req, res) => {
  try {
    const { bill_id } = req.body;
    if (!bill_id) {
      return res.status(400).json({ error: 'Bill ID is required' });
    }

    const bill = getFullBillById(bill_id);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    if (bill.status === 'Paid') {
      return res.status(400).json({ error: 'This bill is already paid' });
    }

    const amountPaise = Math.max(100, Math.round(Number(bill.total_amount) * 100));
    const cfg = getRazorpayConfig();

    let orderId = `order_rzp_test_${Date.now()}`;
    let isTestSandbox = true;

    if (cfg.hasLiveTestKeys) {
      const authHeader = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${authHeader}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: bill.bill_number,
          notes: {
            uhid: bill.uhid,
            bill_id: bill.id,
            platform: 'MediLink Healthcare Cloud'
          }
        })
      });

      if (!rzpRes.ok) {
        const errBody = await rzpRes.json().catch(() => ({}));
        throw new Error(errBody?.error?.description || 'Razorpay Test API order creation failed');
      }

      const rzpOrder = await rzpRes.json();
      orderId = rzpOrder.id;
      isTestSandbox = false;
    }

    db.prepare('UPDATE patient_bills SET razorpay_order_id = ? WHERE id = ?').run(orderId, bill.id);

    res.json({
      order_id: orderId,
      amount_paise: amountPaise,
      amount_inr: bill.total_amount,
      currency: 'INR',
      key_id: cfg.keyId,
      is_test_sandbox: isTestSandbox,
      bill: getFullBillById(bill.id)
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    res.status(500).json({ error: err.message || 'Failed to initiate Razorpay order' });
  }
});

// Verify Razorpay Test Payment (supports both HMAC-SHA256 live test signatures & test sandbox)
router.post('/razorpay/verify', (req, res) => {
  try {
    const {
      bill_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      payment_method,
      is_test_sandbox
    } = req.body;

    if (!bill_id || !razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({ error: 'Bill ID, Razorpay order ID, and payment ID are required' });
    }

    const bill = db.prepare('SELECT * FROM patient_bills WHERE id = ?').get(bill_id);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    const cfg = getRazorpayConfig();
    if (cfg.hasLiveTestKeys && !is_test_sandbox) {
      if (!razorpay_signature) {
        return res.status(400).json({ error: 'Missing Razorpay payment signature' });
      }
      const expectedSig = crypto
        .createHmac('sha256', cfg.keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sigBuf = Buffer.from(razorpay_signature, 'utf8');
      const expBuf = Buffer.from(expectedSig, 'utf8');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(400).json({ error: 'Invalid Razorpay payment signature' });
      }
    }

    const method = payment_method || 'Razorpay UPI (Test)';
    const paidAt = new Date().toISOString();

    db.transaction(() => {
      db.prepare(`
        UPDATE patient_bills
        SET status = 'Paid',
            payment_method = ?,
            razorpay_order_id = ?,
            razorpay_payment_id = ?,
            razorpay_signature = ?,
            paid_at = ?
        WHERE id = ?
      `).run(
        method,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature || 'sig_rzp_test_sandbox_verified',
        paidAt,
        bill_id
      );

      db.prepare(`
        INSERT INTO audit_logs (id, actor_id, actor_role, uhid, action, details)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        'aud-' + Date.now(),
        bill.uhid,
        'patient',
        bill.uhid,
        'BILL_PAID_RAZORPAY',
        `Patient paid ₹${bill.total_amount} for ${bill.bill_number} via ${method} (${razorpay_payment_id})`
      );
    })();

    res.json({
      success: true,
      message: 'Payment verified and receipt generated!',
      bill: getFullBillById(bill_id)
    });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    res.status(500).json({ error: 'Failed to verify Razorpay payment' });
  }
});

export default router;
