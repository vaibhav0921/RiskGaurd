import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Toast       from './components/Toast';
import Navbar      from './components/Navbar';
import LoginPage   from './pages/LoginPage';
import PlansPage   from './pages/PlansPage';
import PaymentPage from './pages/PaymentPage';
import SuccessPage from './pages/SuccessPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage  from './pages/SettingsPage';

// ── Route names ────────────────────────────────────────────────────
// login | plans | payment | success | app
function AppRouter() {
  const { user, subscription } = useApp();
  const [route,     setRoute]     = useState('login');
  const [activeTab, setActiveTab] = useState('home');

  // ── Navigate helpers ───────────────────────────────────────────
  const goTo = (r) => setRoute(r);

  // ── Decide what to render ──────────────────────────────────────
  const renderPage = () => {
    switch (route) {

      case 'login':
        return (
          <LoginPage
            onSuccess={() => goTo('app')}
            onNeedPlans={() => goTo('plans')}
          />
        );

      case 'plans':
        return (
          <PlansPage onContinue={() => goTo('payment')} />
        );

      case 'payment':
        return (
          <PaymentPage
            onBack={() => goTo('plans')}
            onSuccess={() => goTo('success')}
          />
        );

      case 'success':
        return (
          <SuccessPage onDashboard={() => { setActiveTab('home'); goTo('app'); }} />
        );

      case 'app':
        return (
          <>
            <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
            {activeTab === 'home'  && <DashboardPage />}
            {activeTab === 'rules' && <SettingsPage />}
          </>
        );

      default:
        return <LoginPage onSuccess={() => goTo('app')} onNeedPlans={() => goTo('plans')} />;
    }
  };

  return (
    <>
      {/* Ambient background effects */}
      <div className="ambient" aria-hidden="true" />
      <div className="noise"   aria-hidden="true" />

      {/* Page content */}
      {renderPage()}

      {/* Global toast */}
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
