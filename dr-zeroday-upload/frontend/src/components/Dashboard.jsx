import React from 'react';

export default function Dashboard({ cves, scanHistory, setActiveTab }) {
  // Aggregate statistics
  const totalScans = scanHistory.length;
  const totalPortsScanned = scanHistory.reduce((acc, scan) => {
    return acc + (scan.services ? scan.services.length : 0);
  }, 0);
  
  const vulnCounts = scanHistory.reduce((acc, scan) => {
    if (scan.services) {
      scan.services.forEach(srv => {
        if (srv.vulnerabilities) {
          srv.vulnerabilities.forEach(vuln => {
            acc[vuln.severity] = (acc[vuln.severity] || 0) + 1;
            acc.total += 1;
          });
        }
      });
    }
    return acc;
  }, { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, total: 0 });

  const getRiskIndex = () => {
    if (vulnCounts.total === 0) return { val: 'SECURE', color: 'var(--color-low)' };
    if (vulnCounts.CRITICAL > 0) return { val: 'CRITICAL RISK', color: 'var(--color-critical)' };
    if (vulnCounts.HIGH > 0) return { val: 'HIGH RISK', color: 'var(--color-high)' };
    if (vulnCounts.MEDIUM > 0) return { val: 'MEDIUM RISK', color: 'var(--color-medium)' };
    return { val: 'LOW RISK', color: 'var(--color-info)' };
  };

  const risk = getRiskIndex();

  return (
    <div style={styles.container}>
      <h2 style={styles.title} className="glow-cyan">Threat Intel Dashboard</h2>
      <p style={styles.desc}>Real-time network security health and vulnerabilities signatures summary.</p>

      {/* Main Stats Row */}
      <div style={styles.statsGrid}>
        <div className="glass-card" style={styles.statCard}>
          <div style={styles.cardHeader}>
            <span style={styles.statEmoji}>🛡️</span>
            <span style={{ color: risk.color, fontWeight: '700', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>RISK RATING</span>
          </div>
          <h3 style={{ ...styles.statVal, color: risk.color }}>{risk.val}</h3>
          <p style={styles.statLabel}>Local Network Risk Level</p>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={styles.cardHeader}>
            <span style={styles.statEmoji}>📡</span>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: '700', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>SCANS EXECUTED</span>
          </div>
          <h3 style={styles.statVal}>{totalScans}</h3>
          <p style={styles.statLabel}>Probes Run This Session</p>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={styles.cardHeader}>
            <span style={styles.statEmoji}>🔥</span>
            <span style={{ color: 'var(--color-high)', fontWeight: '700', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>VULNERABILITIES</span>
          </div>
          <h3 style={{ ...styles.statVal, color: vulnCounts.total > 0 ? 'var(--color-critical)' : 'var(--text-primary)' }}>{vulnCounts.total}</h3>
          <p style={styles.statLabel}>Known Threat Detections</p>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={styles.cardHeader}>
            <span style={styles.statEmoji}>🔌</span>
            <span style={{ color: 'var(--accent-purple)', fontWeight: '700', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>PORTS PROBED</span>
          </div>
          <h3 style={styles.statVal}>{totalPortsScanned}</h3>
          <p style={styles.statLabel}>TCP Port Endpoints Audited</p>
        </div>
      </div>

      <div style={styles.twoColumnGrid}>
        {/* Left Side: Vulnerability Severity Graph / Indicators */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>Vulnerability Severity Spread</h3>
          <div style={styles.distributionContainer}>
            {vulnCounts.total === 0 ? (
              <div style={styles.noData}>
                <span>🟢</span>
                <p style={{ marginTop: 12, color: 'var(--text-secondary)' }}>No active threats detected. Execute a Threat Scan to get started.</p>
                <button className="glow-btn-cyan" onClick={() => setActiveTab('scanner')} style={styles.inlineBtn}>
                  Launch Scanner
                </button>
              </div>
            ) : (
              <div style={styles.barsList}>
                {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(level => {
                  const count = vulnCounts[level];
                  const percentage = vulnCounts.total > 0 ? (count / vulnCounts.total) * 100 : 0;
                  const colors = {
                    CRITICAL: 'var(--color-critical)',
                    HIGH: 'var(--color-high)',
                    MEDIUM: 'var(--color-medium)',
                    LOW: 'var(--color-low)'
                  };

                  return (
                    <div key={level} style={styles.barItem}>
                      <div style={styles.barHeader}>
                        <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{level}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: colors[level] }}>{count}</span>
                      </div>
                      <div style={styles.barTrack}>
                        <div style={{ ...styles.barFill, width: `${percentage}%`, backgroundColor: colors[level] }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Quick Educational & Quick Start Panel */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>Responsible Disclosure Academy</h3>
          <p style={styles.cardDesc}>Responsible vulnerability management is a core pillar of cyber defense. Do not perform unauthorized scanning on external corporate resources.</p>
          
          <div style={styles.academyInfoBox}>
            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>💡</span>
              <div>
                <strong style={{ color: 'var(--accent-cyan)' }}>Vulnerability Triage</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>Assess the severity using CVSS v3 vectors to prioritize fix actions.</p>
              </div>
            </div>

            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>🛡️</span>
              <div>
                <strong style={{ color: 'var(--accent-purple)' }}>Coordinate Disclosure</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>Always contact system admins or vulnerability coordinators in private first.</p>
              </div>
            </div>
          </div>

          <button className="glow-btn-purple" onClick={() => setActiveTab('academy')} style={{ ...styles.inlineBtn, width: '100%', marginTop: 20 }}>
            Enter Academy
          </button>
        </div>
      </div>

      {/* Database Quick Stats */}
      <div className="glass-card" style={styles.footerPanel}>
        <div style={styles.dbStat}>
          <span style={styles.dbEmoji}>📚</span>
          <div>
            <strong style={{ fontSize: '1rem', color: 'var(--accent-cyan)' }}>{cves.length} Signatures Loaded</strong>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Signatures are matched local-first to identify service CVEs safely.</p>
          </div>
        </div>
        <button onClick={() => setActiveTab('cvedb')} style={styles.viewDbBtn}>
          Browse Database &rarr;
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700'
  },
  desc: {
    color: 'var(--text-secondary)',
    fontSize: '0.95rem'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px'
  },
  statCard: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  statEmoji: {
    fontSize: '1.25rem'
  },
  statVal: {
    fontSize: '2rem',
    fontWeight: '800',
    fontFamily: 'var(--font-mono)'
  },
  statLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)'
  },
  twoColumnGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    '@media(max-width: 900px)': {
      gridTemplateColumns: '1fr'
    }
  },
  card: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column'
  },
  cardTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    marginBottom: '8px'
  },
  cardDesc: {
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    lineHeight: '1.5',
    marginBottom: '16px'
  },
  distributionContainer: {
    flexGrow: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '180px'
  },
  noData: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px'
  },
  inlineBtn: {
    marginTop: '16px',
    padding: '10px 24px',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  barsList: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  barItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  barHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem'
  },
  barTrack: {
    height: '8px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  barFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.4s ease'
  },
  academyInfoBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '12px'
  },
  infoRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start'
  },
  infoIcon: {
    fontSize: '1.25rem',
    background: 'rgba(255,255,255,0.03)',
    padding: '6px',
    borderRadius: '6px'
  },
  footerPanel: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    '@media(max-width: 600px)': {
      flexDirection: 'column',
      gap: '16px',
      alignItems: 'flex-start'
    }
  },
  dbStat: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  dbEmoji: {
    fontSize: '2rem'
  },
  viewDbBtn: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--glass-border)',
    padding: '10px 18px',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    fontSize: '0.9rem',
    transition: 'all 0.2s ease',
    outline: 'none'
  }
};
