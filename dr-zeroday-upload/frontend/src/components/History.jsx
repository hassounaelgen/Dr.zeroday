import React from 'react';

export default function History({ scanHistory }) {
  
  const handleExportJson = (scan) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scan, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `drzeroday_scan_${scan.ip}_${new Date(scan.scannedAt).getTime()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportText = (scan) => {
    let report = `DR.ZERODAY THREAT AUDIT REPORT\n`;
    report += `=============================\n`;
    report += `Target Host: ${scan.ip}\n`;
    report += `Resolved Name: ${scan.hostname}\n`;
    report += `Audited On: ${new Date(scan.scannedAt).toLocaleString()}\n\n`;
    
    scan.services.forEach(srv => {
      report += `[Port ${srv.port}] Status: ${srv.status.toUpperCase()}\n`;
      if (srv.banner) report += `  Banner: ${srv.banner}\n`;
      if (srv.vulnerabilities && srv.vulnerabilities.length > 0) {
        report += `  WARNING: ${srv.vulnerabilities.length} Threat(s) Found:\n`;
        srv.vulnerabilities.forEach(v => {
          report += `  - [${v.cve_id}] ${v.name} (Severity: ${v.severity} - CVSS ${v.cvss})\n`;
          report += `    Remediation: ${v.remediation}\n`;
        });
      }
      report += `\n`;
    });

    const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(report);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `drzeroday_report_${scan.ip}.txt`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title} className="glow-cyan">Session Scan History</h2>
      <p style={styles.desc}>Review previously executed port audits, threat exposures records, and export reports.</p>

      <div style={styles.historyList}>
        {scanHistory.length === 0 ? (
          <div className="glass-card" style={styles.noHistory}>
            <span>📭</span>
            <p style={{ marginTop: 12, color: 'var(--text-secondary)' }}>No scan audits found in this session history.</p>
          </div>
        ) : (
          scanHistory.map((scan, index) => {
            const openServices = scan.services ? scan.services.filter(s => s.status === 'open') : [];
            const vulnerabilitiesFound = openServices.reduce((acc, s) => acc + (s.vulnerabilities ? s.vulnerabilities.length : 0), 0);

            return (
              <div key={index} className="glass-card" style={styles.historyCard}>
                <div style={styles.cardMain}>
                  <div>
                    <h3 style={styles.hostIp}>{scan.ip}</h3>
                    <span style={styles.hostMeta}>Resolved Name: {scan.hostname}</span>
                  </div>
                  
                  <div style={styles.metricsBox}>
                    <div style={styles.metricValCol}>
                      <span style={styles.metricLabel}>SERVICES OPEN</span>
                      <strong style={styles.metricVal}>{openServices.length}</strong>
                    </div>

                    <div style={styles.metricValCol}>
                      <span style={styles.metricLabel}>DETECTED THREATS</span>
                      <strong style={{
                        ...styles.metricVal,
                        color: vulnerabilitiesFound > 0 ? 'var(--color-critical)' : 'var(--color-low)'
                      }}>
                        {vulnerabilitiesFound}
                      </strong>
                    </div>

                    <div style={styles.metricValCol}>
                      <span style={styles.metricLabel}>AUDITED AT</span>
                      <span style={styles.timeVal}>{new Date(scan.scannedAt).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>

                <div style={styles.actionBlock}>
                  <button className="glow-btn-cyan" onClick={() => handleExportText(scan)} style={styles.exportBtn}>
                    Download TXT Report
                  </button>
                  <button className="glow-btn-purple" onClick={() => handleExportJson(scan)} style={styles.exportBtn}>
                    Export JSON Data
                  </button>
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
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  noHistory: {
    textAlign: 'center',
    padding: '48px',
    color: 'var(--text-secondary)'
  },
  historyCard: {
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px'
  },
  cardMain: {
    display: 'flex',
    gap: '40px',
    alignItems: 'center',
    flexGrow: 1,
    flexWrap: 'wrap'
  },
  hostIp: {
    fontSize: '1.2rem',
    fontFamily: 'var(--font-mono)',
    fontWeight: '700'
  },
  hostMeta: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)'
  },
  metricsBox: {
    display: 'flex',
    gap: '24px',
    flexWrap: 'wrap'
  },
  metricValCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  metricLabel: {
    fontSize: '0.65rem',
    color: 'var(--text-muted)',
    letterSpacing: '0.5px'
  },
  metricVal: {
    fontSize: '1.1rem',
    fontWeight: '800',
    fontFamily: 'var(--font-mono)'
  },
  timeVal: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginTop: 4
  },
  actionBlock: {
    display: 'flex',
    gap: '10px'
  },
  exportBtn: {
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    cursor: 'pointer'
  }
};
