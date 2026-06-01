import React, { useState } from 'react';

export default function CveDatabase({ cves }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');

  const filteredCves = cves.filter(cve => {
    const matchesSearch = cve.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cve.cve_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cve.service.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesSeverity = selectedSeverity === 'ALL' || cve.severity === selectedSeverity;

    return matchesSearch && matchesSeverity;
  });

  const getSeverityStyle = (severity) => {
    const styles = {
      CRITICAL: { bg: 'rgba(213,0,0,0.15)', text: 'var(--color-critical)' },
      HIGH: { bg: 'rgba(255,87,34,0.15)', text: 'var(--color-high)' },
      MEDIUM: { bg: 'rgba(255,179,0,0.15)', text: 'var(--color-medium)' },
      LOW: { bg: 'rgba(0,230,118,0.15)', text: 'var(--color-low)' }
    };
    return styles[severity] || { bg: 'rgba(255,255,255,0.05)', text: 'var(--text-secondary)' };
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title} className="glow-cyan">Vulnerability Signature Library</h2>
      <p style={styles.desc}>Inspect pre-mapped exploit signatures, regex banner matches, and recommended remediations.</p>

      {/* Filter and Search controls */}
      <div className="glass-card" style={styles.controlsCard}>
        <input
          type="text"
          placeholder="Search by vulnerability name, CVE-ID, or affected software..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={styles.searchInput}
        />
        
        <select
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          style={styles.selectInput}
        >
          <option value="ALL">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
      </div>

      {/* CVE Grid Cards */}
      <div style={styles.grid}>
        {filteredCves.length === 0 ? (
          <div style={styles.noResults}>
            <span>🔍</span>
            <p>No signatures matching search metrics found.</p>
          </div>
        ) : (
          filteredCves.map(cve => {
            const sevStyle = getSeverityStyle(cve.severity);
            return (
              <div key={cve.id} className="glass-card" style={styles.cveCard}>
                <div style={styles.cveHeader}>
                  <div>
                    <h3 style={styles.cveName}>{cve.name}</h3>
                    <span style={styles.cveId}>{cve.cve_id}</span>
                  </div>
                  <span style={{ ...styles.severityBadge, backgroundColor: sevStyle.bg, color: sevStyle.text }}>
                    {cve.severity} ({cve.cvss})
                  </span>
                </div>

                <div style={styles.metaRow}>
                  <div style={styles.metaCol}>
                    <span style={styles.metaLabel}>AFFECTED SERVICE:</span>
                    <strong style={styles.metaVal}>{cve.service}</strong>
                  </div>
                  <div style={styles.metaCol}>
                    <span style={styles.metaLabel}>MATCH PATTERN (REGEX):</span>
                    <code style={styles.regexVal}>{cve.banner_pattern}</code>
                  </div>
                </div>

                <p style={styles.cveDesc}>{cve.description}</p>

                <div style={styles.pocContainer}>
                  <span style={styles.pocLabel}>EXPLOIT THEORY & PoC STEPS:</span>
                  <pre style={styles.pocContent}>{cve.exploit_proof_of_concept}</pre>
                </div>

                <div style={styles.remediationBox}>
                  <strong style={{ color: 'var(--accent-cyan)', fontSize: '0.8rem', display: 'block', marginBottom: 4 }}>REMEDIATION ACTION:</strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{cve.remediation}</p>
                </div>
              </div>
            );
          })
        )}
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
  controlsCard: {
    padding: '16px',
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap'
  },
  searchInput: {
    flexGrow: 1,
    padding: '12px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-primary)',
    fontSize: '0.95rem',
    outline: 'none'
  },
  selectInput: {
    padding: '12px 24px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-primary)',
    fontSize: '0.95rem',
    outline: 'none',
    cursor: 'pointer'
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  noResults: {
    textAlign: 'center',
    padding: '40px',
    color: 'var(--text-secondary)'
  },
  cveCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  cveHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    paddingBottom: '12px'
  },
  cveName: {
    fontSize: '1.2rem',
    fontWeight: '600'
  },
  cveId: {
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem'
  },
  severityBadge: {
    padding: '4px 10px',
    borderRadius: '6px',
    fontWeight: 'bold',
    fontSize: '0.8rem',
    fontFamily: 'var(--font-mono)'
  },
  metaRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    background: 'rgba(255,255,255,0.01)',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.02)',
    '@media(max-width: 600px)': {
      gridTemplateColumns: '1fr'
    }
  },
  metaCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  metaLabel: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    letterSpacing: '0.5px'
  },
  metaVal: {
    fontSize: '0.9rem'
  },
  regexVal: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--accent-purple)'
  },
  cveDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5'
  },
  pocContainer: {
    background: '#0c0d15',
    padding: '14px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.03)'
  },
  pocLabel: {
    fontSize: '0.75rem',
    color: 'var(--color-medium)',
    fontWeight: 'bold',
    display: 'block',
    marginBottom: '8px'
  },
  pocContent: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    whiteSpace: 'pre-wrap',
    lineHeight: '1.4',
    color: 'var(--text-secondary)'
  },
  remediationBox: {
    background: 'rgba(0, 240, 255, 0.03)',
    borderLeft: '3px solid var(--accent-cyan)',
    padding: '12px',
    borderRadius: '0 8px 8px 0'
  }
};
