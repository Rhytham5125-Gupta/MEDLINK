import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Landmark,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  QrCode
} from 'lucide-react';
import { apiBilling } from '../utils/api';

function loadRazorpayCheckoutScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RazorpayCheckoutModal({ bill, patient, onClose, onPaymentSuccess }) {
  const [orderData, setOrderData] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Payment method tabs inside Razorpay Test Gateway
  const [methodTab, setMethodTab] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiId, setUpiId] = useState('success@razorpay');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('123');
  const [cardName, setCardName] = useState(patient?.full_name || 'Rahul Sharma');
  const [bankName, setBankName] = useState('State Bank of India');

  useEffect(() => {
    let active = true;

    async function initOrder() {
      try {
        setIsInitializing(true);
        setErrorMsg('');
        const order = await apiBilling.createRazorpayOrder(bill.id);
        if (!active) return;
        setOrderData(order);

        // If real Razorpay Test API keys are configured on backend, launch official Razorpay Checkout
        if (!order.is_test_sandbox) {
          const loaded = await loadRazorpayCheckoutScript();
          if (loaded && window.Razorpay && active) {
            const options = {
              key: order.key_id,
              amount: order.amount_paise,
              currency: order.currency,
              name: 'MediLink Healthcare Cloud',
              description: `Hospital Bill ${bill.bill_number}`,
              order_id: order.order_id,
              prefill: {
                name: patient?.full_name || bill.patient_name || '',
                email: patient?.email || bill.patient_email || '',
                contact: patient?.phone || bill.patient_phone || ''
              },
              notes: {
                uhid: bill.uhid,
                bill_number: bill.bill_number
              },
              theme: { color: '#0891b2' },
              handler: async function (response) {
                try {
                  setIsProcessing(true);
                  const verified = await apiBilling.verifyRazorpayPayment({
                    bill_id: bill.id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    payment_method: 'Razorpay Test Checkout',
                    is_test_sandbox: false
                  });
                  if (onPaymentSuccess) onPaymentSuccess(verified.bill);
                } catch (verifyErr) {
                  setErrorMsg(verifyErr.message || 'Payment verification failed');
                } finally {
                  setIsProcessing(false);
                }
              },
              modal: {
                ondismiss: () => {
                  if (active) setIsInitializing(false);
                }
              }
            };
            const rzp = new window.Razorpay(options);
            rzp.open();
          }
        }
      } catch (err) {
        if (active) setErrorMsg(err.message || 'Could not initialize Razorpay Test Order');
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    initOrder();
    return () => { active = false; };
  }, [bill?.id]);

  const handleSandboxPay = async (e) => {
    e.preventDefault();
    if (!orderData) return;

    if (methodTab === 'upi' && !upiId.includes('@')) {
      setErrorMsg('Please enter a valid UPI ID (e.g. success@razorpay or name@okaxis)');
      return;
    }
    if (methodTab === 'card' && cardNumber.replace(/\s+/g, '').length < 12) {
      setErrorMsg('Please enter a valid 16-digit test card number');
      return;
    }

    try {
      setIsProcessing(true);
      setErrorMsg('');

      const methodLabel =
        methodTab === 'upi'
          ? `Razorpay UPI (${upiApp})`
          : methodTab === 'card'
            ? `Razorpay Card (•••• ${cardNumber.replace(/\s+/g, '').slice(-4)})`
            : `Razorpay NetBanking (${bankName})`;

      const simulatedPaymentId = `pay_rzp_test_${Date.now()}`;
      const verified = await apiBilling.verifyRazorpayPayment({
        bill_id: bill.id,
        razorpay_order_id: orderData.order_id,
        razorpay_payment_id: simulatedPaymentId,
        razorpay_signature: `sig_rzp_test_${Date.now()}`,
        payment_method: methodLabel,
        is_test_sandbox: true
      });

      if (onPaymentSuccess) onPaymentSuccess(verified.bill);
    } catch (err) {
      setErrorMsg(err.message || 'Razorpay test payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '480px', padding: 0, overflow: 'hidden', borderRadius: '16px' }}
      >
        {/* Razorpay Branded Header */}
        <div style={{
          background: 'linear-gradient(135deg, #072654 0%, #0c4a6e 100%)',
          color: '#ffffff',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span style={{
                background: '#38bdf8',
                color: '#072654',
                fontWeight: 800,
                fontSize: '0.68rem',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                letterSpacing: '0.04em'
              }}>
                RAZORPAY TEST MODE
              </span>
              <span style={{ fontSize: '0.72rem', color: '#bae6fd', fontFamily: 'monospace' }}>
                {orderData?.key_id || 'rzp_test_...'}
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#ffffff', fontWeight: 700 }}>
              MediLink Hospital Checkout
            </h3>
            <div style={{ fontSize: '0.78rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
              Bill {bill.bill_number} • UHID: {bill.uhid}
            </div>
          </div>

          <button onClick={onClose} style={{ color: '#cbd5e1', padding: '0.2rem' }}>
            <X size={20} />
          </button>
        </div>

        {/* Amount Banner */}
        <div style={{
          background: '#f8fafc',
          padding: '0.9rem 1.5rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
              Payable Amount
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
              ₹{Number(bill.total_amount).toFixed(2)}
            </div>
          </div>
          {orderData?.order_id && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Order ID</div>
              <div style={{ fontSize: '0.74rem', fontFamily: 'monospace', fontWeight: 600, color: '#0891b2' }}>
                {orderData.order_id}
              </div>
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '1.25rem 1.5rem', background: '#ffffff' }}>
          {errorMsg && (
            <div style={{
              marginBottom: '1rem',
              padding: '0.7rem 0.9rem',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              color: '#b91c1c',
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem'
            }}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {isInitializing ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: '#64748b' }}>
              <Loader2 size={28} style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Creating Razorpay Test Order...</div>
            </div>
          ) : (
            <form onSubmit={handleSandboxPay}>
              {/* Method Selector */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.15rem' }}>
                <button
                  type="button"
                  onClick={() => setMethodTab('upi')}
                  style={{
                    padding: '0.6rem 0.5rem',
                    borderRadius: '8px',
                    border: methodTab === 'upi' ? '2px solid #0891b2' : '1px solid #cbd5e1',
                    background: methodTab === 'upi' ? '#ecfeff' : '#ffffff',
                    color: methodTab === 'upi' ? '#0e7490' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <Smartphone size={15} /> UPI / QR
                </button>
                <button
                  type="button"
                  onClick={() => setMethodTab('card')}
                  style={{
                    padding: '0.6rem 0.5rem',
                    borderRadius: '8px',
                    border: methodTab === 'card' ? '2px solid #0891b2' : '1px solid #cbd5e1',
                    background: methodTab === 'card' ? '#ecfeff' : '#ffffff',
                    color: methodTab === 'card' ? '#0e7490' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <CreditCard size={15} /> Card
                </button>
                <button
                  type="button"
                  onClick={() => setMethodTab('netbanking')}
                  style={{
                    padding: '0.6rem 0.5rem',
                    borderRadius: '8px',
                    border: methodTab === 'netbanking' ? '2px solid #0891b2' : '1px solid #cbd5e1',
                    background: methodTab === 'netbanking' ? '#ecfeff' : '#ffffff',
                    color: methodTab === 'netbanking' ? '#0e7490' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <Landmark size={15} /> Bank
                </button>
              </div>

              {/* UPI Tab */}
              {methodTab === 'upi' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem' }}>
                    {['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'].map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setUpiApp(app)}
                        style={{
                          padding: '0.45rem 0.35rem',
                          borderRadius: '6px',
                          border: upiApp === app ? '1.5px solid #0891b2' : '1px solid #e2e8f0',
                          background: upiApp === app ? '#f0f9ff' : '#f8fafc',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: upiApp === app ? '#0369a1' : '#334155'
                        }}
                      >
                        {app}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
                      UPI ID / VPA (Test VPA: <code>success@razorpay</code>)
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="success@razorpay"
                      required
                    />
                  </div>

                  <div style={{
                    padding: '0.65rem 0.85rem',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px dashed #cbd5e1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    fontSize: '0.76rem',
                    color: '#475569'
                  }}>
                    <QrCode size={22} color="#0891b2" />
                    <span>
                      Instant UPI Test Collect request will be authorized via <strong>{upiApp}</strong> ({upiId}).
                    </span>
                  </div>
                </div>
              )}

              {/* Card Tab */}
              {methodTab === 'card' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.76rem', color: '#64748b' }}>Razorpay Test Visa / RuPay Card</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCardNumber('4111 1111 1111 1111');
                        setCardExpiry('12/29');
                        setCardCvv('123');
                      }}
                      style={{ fontSize: '0.72rem', color: '#0891b2', fontWeight: 700 }}
                    >
                      Fill Test Card
                    </button>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 1111 1111 1111"
                      required
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="12/29"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>
                        CVV
                      </label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="123"
                        maxLength={4}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              {/* NetBanking Tab */}
              {methodTab === 'netbanking' && (
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    Select Bank (Test Mode)
                  </label>
                  <select value={bankName} onChange={(e) => setBankName(e.target.value)}>
                    <option value="State Bank of India">State Bank of India (SBI)</option>
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  marginTop: '1.25rem',
                  padding: '0.85rem',
                  fontSize: '0.96rem',
                  fontWeight: 700,
                  background: '#072654',
                  borderColor: '#072654'
                }}
              >
                <Lock size={16} />
                {isProcessing ? 'Authorizing Test Payment...' : `Pay ₹${Number(bill.total_amount).toFixed(2)} via Razorpay Test`}
              </button>

              <div style={{
                marginTop: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
                fontSize: '0.72rem',
                color: '#64748b'
              }}>
                <ShieldCheck size={14} color="#10b981" />
                <span>Secured by Razorpay Test Gateway • No real money is charged</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
