import React from 'react';
import { useApp } from '../context/AppContext';

const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="#0d0f14" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, subscription, logout } = useApp();

  return (
    <header className="navbar">
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'var(--lime)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 12px rgba(163,230,53,0.35)',
            flexShrink: 0,
          }}>
            <ShieldIcon />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
            RiskGuard
          </span>
        </div>

        {/* Nav tabs */}
        <nav style={{ display: 'flex', gap: 2 }}>
          <button className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
            🏠 Home
          </button>
          <button className={`nav-btn ${activeTab === 'rules' ? 'active' : ''}`} onClick={() => setActiveTab('rules')}>
            ⚙ My Rules
          </button>
        </nav>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {subscription && (
            <span className={`badge ${subscription.planId === 'advanced' ? 'badge-gold' : subscription.planId === 'pro' ? 'badge-lime' : 'badge-sky'}`}>
              {subscription.planName?.toUpperCase() || 'ACTIVE'}
            </span>
          )}
          <button
            onClick={logout}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'rgba(255,255,255,0.3)', fontSize: 12,
              fontFamily: 'var(--font-body)', padding: '4px 6px',
              transition: 'color 0.2s', borderRadius: 6,
            }}
            onMouseOver={e => e.target.style.color = 'var(--rose)'}
            onMouseOut={e => e.target.style.color = 'rgba(255,255,255,0.3)'}
          >
            Sign out
          </button>
        </div>

      </div>
    </header>
  );
}
