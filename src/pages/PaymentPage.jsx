import React, { useState } from 'react';
import { useApp, PLANS } from '../context/AppContext';
import Spinner from '../components/Spinner';

const BANKS = [
  'State Bank of India (SBI)',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank (PNB)',
  'Bank of Baroda',
  'Yes Bank',
  'IndusInd Bank',
  'Canara Bank',
  'Union Bank of India',
  'Indian Bank',
];

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/>
    <path d="M7 11V7a5 5 0 0110 0v4"/>
  </svg>
);

function formatCardNumber(val) {
  return val.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(val) {
  let v = val.replace(/\D/g, '').substring(0, 4);
  if (v.length >= 3) v = v.substring(0, 2) + ' / ' + v.substring(2);
  return v;
}

function PayMethod({ id, icon, label, sub, extra, selected, onSelect, children }) {
  return (
    <div className={`pay-method ${selected ? 'pay-selected' : ''}`} onClick={() => onSelect(id)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          ...icon.style,
        }}>
          {icon.content}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', marginBottom: 1 }}>{label}</div>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{sub}</div>
        </div>
        {extra}
        {/* Radio dot */}
        <div style={{
          width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
          border: `2px solid ${selected ? 'var(--lime)' : 'rgba(255,255,255,0.2)'}`,
          background: selected ? 'var(--lime)' : 'transparent',
          transition: 'all 0.2s',
        }} />
      </div>
      {selected && children && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          {children}
        </div>
      )}
    </div>
  );
}

export default function PaymentPage({ onBack, onSuccess }) {
  const { selectedPlan, activateSubscription, showToast } = useApp();
  const plan = PLANS[selectedPlan];

  const [method,  setMethod]  = useState(null);
  const [loading, setLoading] = useState(false);

  // UPI
  const [upiId, setUpiId] = useState('');
  // Net banking
  const [bank, setBank] = useState('');
  // Card
  const [cardNum,    setCardNum]    = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv,    setCardCvv]    = useState('');
  const [cardName,   setCardName]   = useState('');

  const handlePay = async () => {
    if (!method) { showToast('Please select a payment method', 'error'); return; }

    // Basic validation
    if ((method === 'phonepe' || method === 'gpay') && !upiId.trim()) {
      showToast('Please enter your UPI ID', 'error'); return;
    }
    if (method === 'netbanking' && !bank) {
      showToast('Please select your bank', 'error'); return;
    }
    if (method === 'card') {
      if (cardNum.replace(/\s/g,'').length < 16) { showToast('Enter a valid 16-digit card number', 'error'); return; }
      if (cardExpiry.length < 7) { showToast('Enter a valid expiry date', 'error'); return; }
      if (cardCvv.length < 3)   { showToast('Enter a valid CVV', 'error'); return; }
      if (!cardName.trim())     { showToast('Enter cardholder name', 'error'); return; }
    }

    setLoading(true);
    // ── Simulate payment gateway (replace with Razorpay SDK in production) ──
    await new Promise(r => setTimeout(r, 2200));
    activateSubscription(selectedPlan);
    setLoading(false);
    onSuccess();
  };

  if (!plan) return null;

  return (
    <div className="page-wrap" style={{ padding: '40px 16px 60px' }}>
      <div className="max-w-md">

        {/* Back */}
        <button
          onClick={onBack}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--muted)', fontSize: 13, fontFamily: 'var(--font-body)',
            display: 'flex', alignItems: 'center', gap: 6,
            marginBottom: 28, padding: 0, transition: 'color 0.2s',
          }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--lime)'}
          onMouseOut={e => e.currentTarget.style.color = 'var(--muted)'}
        >
          ← Back to plans
        </button>

        {/* Order Summary */}
        <div className="glass anim-fade-up d0" style={{ borderRadius: 18, padding: 20, marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12 }}>
            Order Summary
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, fontSize: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(163,230,53,0.1)',
              }}>
                {plan.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{plan.name} Plan</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{plan.duration}</div>
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--text)' }}>
              {plan.currency}{plan.price}
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="anim-fade-up d1" style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--text)', marginBottom: 16 }}>
            Choose Payment Method
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

            {/* PhonePe */}
            <PayMethod
              id="phonepe"
              icon={{ content: '📱', style: { background: '#5f259f', fontSize: 18 } }}
              label="PhonePe"
              sub="UPI · Instant transfer"
              selected={method === 'phonepe'}
              onSelect={setMethod}
            >
              <input
                className="input-field"
                placeholder="Enter UPI ID (e.g. 9999999999@ybl)"
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                style={{ fontSize: 13 }}
              />
            </PayMethod>

            {/* GPay */}
            <PayMethod
              id="gpay"
              icon={{ content: '🅖', style: { background: '#fff', fontSize: 18 } }}
              label="Google Pay"
              sub="UPI · Pay via GPay app"
              selected={method === 'gpay'}
              onSelect={setMethod}
            >
              <input
                className="input-field"
                placeholder="Enter UPI ID (e.g. name@okicici)"
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                style={{ fontSize: 13 }}
              />
            </PayMethod>

            {/* Net Banking */}
            <PayMethod
              id="netbanking"
              icon={{ content: '🏦', style: { background: 'rgba(56,189,248,0.12)', fontSize: 18 } }}
              label="Net Banking"
              sub="All major Indian banks"
              selected={method === 'netbanking'}
              onSelect={setMethod}
            >
              <select
                className="input-field"
                value={bank}
                onChange={e => setBank(e.target.value)}
                style={{ fontSize: 13, cursor: 'pointer' }}
              >
                <option value="">Select your bank</option>
                {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </PayMethod>

            {/* Card */}
            <PayMethod
              id="card"
              icon={{ content: '💳', style: { background: 'rgba(251,113,133,0.12)', fontSize: 18 } }}
              label="Credit / Debit Card"
              sub="Visa · Mastercard · RuPay"
              selected={method === 'card'}
              onSelect={setMethod}
              extra={
                <div style={{ display: 'flex', gap: 4, marginRight: 4 }}>
                  <span style={{ background: '#1a1f71', color: '#fff', fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 3 }}>VISA</span>
                  <span style={{ background: '#252525', color: '#f79e1b', fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 3 }}>MC</span>
                  <span style={{ background: '#006600', color: '#fff', fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 3 }}>RuPay</span>
                </div>
              }
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input
                  className="input-field"
                  placeholder="Card Number (16 digits)"
                  value={cardNum}
                  onChange={e => setCardNum(formatCardNumber(e.target.value))}
                  style={{ fontSize: 14, letterSpacing: '2px' }}
                />
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    className="input-field"
                    placeholder="MM / YY"
                    value={cardExpiry}
                    onChange={e => setCardExpiry(formatExpiry(e.target.value))}
                    style={{ fontSize: 13 }}
                  />
                  <input
                    className="input-field"
                    placeholder="CVV"
                    type="password"
                    maxLength={4}
                    value={cardCvv}
                    onChange={e => setCardCvv(e.target.value.replace(/\D/g,'').substring(0,4))}
                    style={{ fontSize: 13 }}
                  />
                </div>
                <input
                  className="input-field"
                  placeholder="Cardholder Name"
                  value={cardName}
                  onChange={e => setCardName(e.target.value.toUpperCase())}
                  style={{ fontSize: 13, textTransform: 'uppercase' }}
                />
              </div>
            </PayMethod>

          </div>
        </div>

        {/* Pay Button */}
        <div className="anim-fade-up d2">
          <button
            className="btn btn-lime btn-lg btn-full"
            onClick={handlePay}
            disabled={loading}
          >
            {loading ? (
              <><Spinner /> Processing payment...</>
            ) : (
              <><LockIcon /> Pay {plan.currency}{plan.price} Securely</>
            )}
          </button>
          <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--muted2)', marginTop: 12 }}>
            🔒 256-bit SSL · PCI DSS Compliant · Instant Activation
          </p>
        </div>

      </div>
    </div>
  );
}
