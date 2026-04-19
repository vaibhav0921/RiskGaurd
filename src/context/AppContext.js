import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

// ── PLAN DEFINITIONS ─────────────────────────────────────────────
export const PLANS = {
  basic: {
    id:        'basic',
    name:      'Basic',
    price:     12,
    currency:  '$',
    months:    1,
    duration:  '1 month access',
    icon:      '🔰',
    badge:     'BASIC',
    color:     'var(--sky)',
    features:  [
      'Consecutive loss rule',
      'Daily loss % limit',
      'Max trades per day',
      'Auto daily reset',
    ],
  },
  pro: {
    id:        'pro',
    name:      'Pro',
    price:     19,
    currency:  '$',
    months:    2,
    duration:  '2 months access',
    icon:      '⚡',
    badge:     'PRO',
    color:     'var(--lime)',
    featured:  true,
    features:  [
      'Everything in Basic',
      'Priority support',
      'Rule override via app',
      'Live status dashboard',
    ],
  },
  advanced: {
    id:        'advanced',
    name:      'Advanced',
    price:     59,
    currency:  '$',
    months:    6,
    duration:  '6 months access',
    icon:      '🏆',
    badge:     'ADV',
    color:     'var(--gold)',
    features:  [
      'Everything in Pro',
      'Unlimited accounts',
      'Advanced analytics',
      'Dedicated support',
    ],
  },
};

export function AppProvider({ children }) {
  // ── Auth
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rg_user')); } catch { return null; }
  });

  // ── Subscription
  const [subscription, setSubscription] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rg_sub')); } catch { return null; }
  });

  // ── Selected plan (during checkout)
  const [selectedPlan, setSelectedPlan] = useState(null);

  // ── Toast
  const [toast, setToast] = useState(null);

  const login = useCallback((email, account) => {
    const u = { email, account };
    localStorage.setItem('rg_user', JSON.stringify(u));
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('rg_user');
    localStorage.removeItem('rg_sub');
    setUser(null);
    setSubscription(null);
    setSelectedPlan(null);
  }, []);

  const activateSubscription = useCallback((planId) => {
    const plan = PLANS[planId];
    if (!plan) return;
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + plan.months);
    const sub = {
      planId,
      planName:  plan.name,
      price:     plan.price,
      expiryDate: expiry.toISOString(),
      activatedAt: new Date().toISOString(),
    };
    localStorage.setItem('rg_sub', JSON.stringify(sub));
    setSubscription(sub);
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const hideToast = useCallback(() => setToast(null), []);

  return (
    <AppContext.Provider value={{
      user, login, logout,
      subscription, activateSubscription,
      selectedPlan, setSelectedPlan,
      toast, showToast, hideToast,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
