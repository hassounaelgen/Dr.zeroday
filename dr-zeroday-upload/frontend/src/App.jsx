import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import CveDatabase from './components/CveDatabase';
import DisclosureAcademy from './components/DisclosureAcademy';
import History from './components/History';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [cves, setCves] = useState([]);
  const [scanHistory, setScanHistory] = useState([]);
  const [backendStatus, setBackendStatus] = useState('offline');

  // Load CVE Database and check backend health on mount
  useEffect(() => {
    async function checkBackend() {
      try {
        const healthRes = await fetch('http://localhost:5000/api/health');
        if (healthRes.ok) {
          setBackendStatus('online');
          
          const cvesRes = await fetch('http://localhost:5000/api/cves');
          if (cvesRes.ok) {
            const data = await cvesRes.json();
            setCves(data);
          }
        }
      } catch (err) {
        console.error('Backend status check failed:', err);
        setBackendStatus('offline');
      }
    }
    
    checkBackend();
  }, []);

  const addScanToHistory = (scanResult) => {
    setScanHistory(prev => [scanResult, ...prev]);
  };

  return (
    <div style={styles.appContainer}>
      {/* Header Bar */}
      <header className="glass-panel" style={styles.header}>
        <div style={styles.logoArea}>
          <span style={styles.logoIcon}>🛡️</span>
          <div>
            <h1 style={styles.logoTitle} className="glow-cyan">Dr.ZeroDay</h1>
            <span style={styles.logoSubtitle}>Premium Vulnerability & Signature Scanner</span>
          </div>
        </div>

        {/* Backend Connectivity Status Badge */}
        <div style={styles.statusIndicator}>
          <span className={`pulsing-dot active ${backendStatus === 'online' ? '' : 'error'}`}></span>
          <span style={{ marginLeft: 8, fontSize: '0.85rem', color: backendStatus === 'online' ? 'var(--color-low)' : 'var(--color-critical)', fontFamily: 'var(--font-mono)' }}>
            ENGINE: {backendStatus.toUpperCase()}
          </span>
        </div>
      </header>

      {/* Workspace Grid Layout */}
      <div style={styles.mainGrid}>
        {/* Navigation Sidebar Panel */}
        <aside className="glass-panel" style={styles.sidebar}>
          <nav style={styles.navMenu}>
            <button
              onClick={() => setActiveTab('dashboard')}
              style={{ ...styles.navItem, ...(activeTab === 'dashboard' ? styles.navItemActive : {}) }}
            >
              <span style={styles.navIcon}>📊</span> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('scanner')}
              style={{ ...styles.navItem, ...(activeTab === 'scanner' ? styles.navItemActive : {}) }}
            >
              <span style={styles.navIcon}>📡</span> Threat Scanner
            </button>
            <button
              onClick={() => setActiveTab('cvedb')}
              style={{ ...styles.navItem, ...(activeTab === 'cvedb' ? styles.navItemActive : {}) }}
            >
              <span style={styles.navIcon}>📖</span> Signature DB
            </button>
            <button
              onClick={() => setActiveTab('academy')}
              style={{ ...styles.navItem, ...(activeTab === 'academy' ? styles.navItemActive : {}) }}
            >
              <span style={styles.navIcon}>🎓</span> Disclosure Academy
            </button>
            <button
              onClick={() => setActiveTab('history')}
              style={{ ...styles.navItem, ...(activeTab === 'history' ? styles.navItemActive : {}) }}
            >
              <span style={styles.navIcon}>📜</span> Scan History ({scanHistory.length})
            </button>
          </nav>
          
          <div style={styles.footerNote}>
            <p>Developed with ❤️ for Responsible Security Practices.</p>
            <p style={{ fontSize: '0.75rem', marginTop: 4, color: 'var(--text-muted)' }}>v1.0.0 Stable</p>
          </div>
        </aside>

        {/* Primary Interface View Panel */}
        <main className="glass-panel" style={styles.contentView}>
          {activeTab === 'dashboard' && (
            <Dashboard cves={cves} scanHistory={scanHistory} setActiveTab={setActiveTab} />
          )}
          {activeTab === 'scanner' && (
            <Scanner 
              addScanToHistory={addScanToHistory} 
              backendStatus={backendStatus} 
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'cvedb' && (
            <CveDatabase cves={cves} />
          )}
          {activeTab === 'academy' && (
            <DisclosureAcademy scanHistory={scanHistory} />
          )}
          {activeTab === 'history' && (
            <History scanHistory={scanHistory} />
          )}
        </main>
      </div>
    </div>
  );
}

const styles = {
  appContainer: {
    maxWidth: 1400,
    margin: '0 auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    gap: '20px'
  },
  header: {
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  logoIcon: {
    fontSize: '2.5rem'
  },
  logoTitle: {
    fontSize: '1.65rem',
    fontWeight: '800',
    letterSpacing: '0.5px',
    lineHeight: 1.1
  },
  logoSubtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    letterSpacing: '1px',
    textTransform: 'uppercase'
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    borderRadius: '30px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)'
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '280px 1fr',
    gap: '20px',
    flexGrow: 1
  },
  sidebar: {
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: 'calc(100vh - 160px)'
  },
  navMenu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px 18px',
    borderRadius: '10px',
    border: '1px solid transparent',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-sans)',
    fontSize: '0.95rem',
    fontWeight: '500',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    width: '100%'
  },
  navItemActive: {
    background: 'rgba(0, 240, 255, 0.08)',
    borderColor: 'rgba(0, 240, 255, 0.2)',
    color: 'var(--accent-cyan)',
    fontWeight: '600',
    boxShadow: '0 0 15px rgba(0, 240, 255, 0.05)'
  },
  navIcon: {
    marginRight: '12px',
    fontSize: '1.2rem'
  },
  footerNote: {
    padding: '0 8px',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4'
  },
  contentView: {
    padding: '24px',
    overflowY: 'auto',
    maxHeight: 'calc(100vh - 160px)'
  }
};
