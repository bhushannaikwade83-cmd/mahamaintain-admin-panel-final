import { useEffect, useState } from 'react';
import { getToken, setToken } from './api.js';
import Login from './pages/Login.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import BannersPage from './pages/BannersPage.jsx';
import OffersPage from './pages/OffersPage.jsx';
import SocietiesPage from './pages/SocietiesPage.jsx';
import SocietyLeadsPage from './pages/SocietyLeadsPage.jsx';
import VendorsPage from './pages/VendorsPage.jsx';

const PAGES = [
  { key: 'leads', label: '📌 Society Leads' },
  { key: 'societies', label: '🏢 Societies' },
  { key: 'services', label: '🔧 Service prices' },
  { key: 'banners', label: '🎨 Home banners' },
  { key: 'offers', label: '🎁 Offers' },
  { key: 'vendors', label: '🧑‍🔧 Vendors' },
];

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => Boolean(getToken()));
  const [page, setPage] = useState('services');

  // Any admin call that gets a 401 (token expired after 24 hours, or logged out
  // elsewhere) sends the panel back to the login screen.
  useEffect(() => {
    const onSessionEnded = () => setLoggedIn(false);
    window.addEventListener('admin-session-ended', onSessionEnded);
    return () => window.removeEventListener('admin-session-ended', onSessionEnded);
  }, []);

  if (!loggedIn) {
    return <Login onLogin={() => setLoggedIn(true)} />;
  }

  function logout() {
    setToken(null);
    setLoggedIn(false);
  }

  return (
    <div style={styles.shell}>
      <header style={styles.header}>
        <strong>Maha Maintain Pro - Admin</strong>
        <button style={styles.linkButton} onClick={logout}>Log out</button>
      </header>
      <nav style={styles.nav}>
        {PAGES.map((p) => (
          <button
            key={p.key}
            onClick={() => setPage(p.key)}
            style={{ ...styles.navButton, ...(page === p.key ? styles.navActive : {}) }}
          >
            {p.label}
          </button>
        ))}
      </nav>
      {page === 'societies' ? (
        /* Full Page Modal for Societies */
        <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
          <div style={{ background: '#fff', padding: '16px 24px', borderBottom: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 'bold', color: '#222' }}>🏢 Societies Management</h2>
            <button
              onClick={() => setPage('services')}
              style={{
                background: '#f15a0b',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 14
              }}
            >
              ← Back to Dashboard
            </button>
          </div>
          <div style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}>
            <SocietiesPage />
          </div>
        </div>
      ) : (
        <main style={styles.main}>
          {page === 'leads' && <SocietyLeadsPage />}
          {page === 'services' && <ServicesPage />}
          {page === 'banners' && <BannersPage />}
          {page === 'offers' && <OffersPage />}
          {page === 'vendors' && <VendorsPage />}
        </main>
      )}
    </div>
  );
}

const styles = {
  shell: { fontFamily: 'system-ui, sans-serif', minHeight: '100vh', background: '#f5f5f5', color: '#222' },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: 'linear-gradient(135deg, #f15a0b 0%, #ff7c32 100%)',
    color: '#fff', padding: '16px 24px', boxShadow: '0 4px 12px rgba(241, 90, 11, 0.3)'
  },
  linkButton: {
    background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.5)',
    color: '#fff', borderRadius: 8, padding: '8px 16px', cursor: 'pointer',
    fontWeight: 600, transition: 'all 0.3s'
  },
  nav: {
    display: 'flex', gap: 12, padding: '16px 24px', background: '#fff',
    borderBottom: '3px solid #f15a0b', boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  navButton: {
    border: 'none', background: 'transparent', borderRadius: 8,
    padding: '10px 18px', cursor: 'pointer', fontWeight: 600, fontSize: 14,
    color: '#666', transition: 'all 0.3s',
  },
  navActive: {
    background: '#f15a0b', color: '#fff', border: 'none'
  },
  main: { padding: 24, maxWidth: 1200, margin: '0 auto' },
};
