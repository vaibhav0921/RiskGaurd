// src/pages/DashboardPage.jsx

import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { validateUser, fetchRules, fetchStatus } from '../api';  // ← add fetchStatus
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import Spinner from '../components/Spinner';

// ── Remove the DEMO_STATUS constant entirely ──

export default function DashboardPage() {
  const { user, subscription } = useApp();

  const [status, setStatus] = useState(null);   // ← starts null
  const [rules, setRules] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      // Fetch live status from EA (via backend)
      const [statusRes, rulesRes] = await Promise.all([
        fetchStatus(user.email, user.account),
        fetchRules(user.email, user.account),
      ]);

      setStatus(statusRes.data);
      setRules(rulesRes.data);
      setLastSync(new Date());
      setError('');
    } catch (err) {
      if (err.code === 'ERR_NETWORK') {
        setError('Backend offline — showing last known data.');
      } else {
        setError('Could not load status. Retrying...');
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 10_000); // poll every 10s
    return () => clearInterval(interval);
  }, [refresh]);

  // ── Loading state ──
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 12 }}>
        <Spinner large />
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>Connecting to your EA...</p>
      </div>
    );
  }

  // ── EA not connected yet ──
  if (!status) {
    return (
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '40px 16px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📡</div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>
          Waiting for EA Connection
        </h3>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>
          Your MT5 EA hasn't sent any data yet.<br />
          Make sure the EA is running on your MT5 terminal<br />
          and that the backend URL is whitelisted.
        </p>
      </div>
    );
  }

  // ── Compute display values ──
  const isActive = status.tradingAllowed;
  const lossAmount = (status.dailyLossPercent / 100) * status.currentEquity;
  const maxTrades = rules?.maxTrades || 5;
  const maxLoss = rules?.maxDailyLoss || 3.0;
  const maxStreak = rules?.maxLossStreak || 2;

  const fmtCurrency = v =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(v);

  const fmtTime = d =>
    d ? d.toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }) : '—';

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '24px 16px 60px' }}>

      {error && (
        <div className="error-box anim-fade-up" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* STATUS BANNER */}
      <div className={`anim-fade-up d0 ${isActive ? 'status-active' : 'status-blocked'}`}
        style={{ borderRadius: 24, padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: isActive ? 'rgba(163,230,53,0.6)' : 'rgba(251,113,133,0.6)', marginBottom: 4 }}>
              Trading Status
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className={isActive ? 'anim-pulse-ring' : ''} style={{
                width: 10, height: 10, borderRadius: '50%',
                background: isActive ? 'var(--lime)' : 'var(--rose)',
                flexShrink: 0,
              }} />
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--text)' }}>
                {isActive ? 'Active ✅' : 'Blocked ❌'}
              </h2>
            </div>
          </div>
          <div style={{ width: 56, height: 56, borderRadius: 16, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isActive ? 'rgba(163,230,53,0.1)' : 'rgba(244,63,94,0.1)' }}>
            {isActive ? '🟢' : '🔴'}
          </div>
        </div>

        <div className={isActive ? 'status-msg-active' : 'status-msg-blocked'}
          style={{ borderRadius: 12, padding: '10px 14px', fontSize: 13 }}>
          {isActive
            ? '✓ All risk rules active. Your account is protected.'
            : `⚠️ ${humanizeReason(status.disabledReason)}`}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>
            Last sync: {fmtTime(lastSync)}
          </span>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>
            #{user?.account}
          </span>
        </div>
      </div>

      {/* STAT CARDS — now all real values */}
      <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12 }}>
        Today's Summary
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        <StatCard
          icon="💰" label="Current Equity"
          value={fmtCurrency(status.currentEquity)}
          sub="Live from MT5"
          valueColor="var(--lime)" delay="d1"
        />
        <StatCard
          icon="📊" label="Trades Today"
          value={`${status.tradesToday} / ${maxTrades}`}
          sub={`${Math.max(0, maxTrades - status.tradesToday)} remaining`}
          valueColor="var(--sky)" delay="d2"
        />
        <StatCard
          icon="📉" label="Today's Loss"
          value={`-${fmtCurrency(lossAmount)}`}
          sub={`${status.dailyLossPercent.toFixed(2)}% of equity`}
          valueColor={lossAmount > 0 ? 'var(--rose)' : 'var(--lime)'}
          delay="d3"
        />
        <StatCard
          icon="🔁" label="Losing Streak"
          value={`${status.consecutiveLosses} in a row`}
          sub="Resets on next win"
          valueColor={status.consecutiveLosses >= maxStreak - 1 ? 'var(--gold)' : 'var(--text)'}
          delay="d4"
        />
      </div>

      {/* RULE HEALTH BARS — now real values vs real limits */}
      <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12 }}>
        Rule Health
      </p>
      <div className="glass anim-fade-up d3" style={{ borderRadius: 18, padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <ProgressBar
            value={status.dailyLossPercent} max={maxLoss}
            color="var(--lime)" label="Daily Loss Limit"
            valueLabel={`${status.dailyLossPercent.toFixed(2)}% / ${maxLoss}%`}
          />
          <ProgressBar
            value={status.tradesToday} max={maxTrades}
            color="var(--sky)" label="Trades Used"
            valueLabel={`${status.tradesToday} / ${maxTrades}`}
          />
          <ProgressBar
            value={status.consecutiveLosses} max={maxStreak}
            color="var(--gold)" label="Loss Streak"
            valueLabel={`${status.consecutiveLosses} / ${maxStreak}`}
          />
        </div>
      </div>

    </div>
  );
}

function humanizeReason(reason) {
  if (!reason) return 'Trading has been stopped for today.';
  const r = reason.toLowerCase();
  if (r.includes('consecutive')) return 'Stopped — too many losing trades in a row.';
  if (r.includes('daily loss')) return 'Stopped — daily loss limit reached.';
  if (r.includes('max trades')) return 'Stopped — maximum trades for today reached.';
  if (r.includes('license')) return 'Stopped — subscription inactive.';
  return `Stopped: ${reason}`;
}