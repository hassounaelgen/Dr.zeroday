import React, { useState, useEffect, useRef } from 'react';

export default function Scanner({ addScanToHistory, backendStatus, setActiveTab }) {
  const [scanMode, setScanMode] = useState('simulate'); // 'simulate' or 'live'
  
  // Targets lists
  const [selectedTargets, setSelectedTargets] = useState(['192.168.1.15']);
  const [liveTargetInput, setLiveTargetInput] = useState('127.0.0.1');
  
  const [selectedPorts, setSelectedPorts] = useState([21, 22, 80, 445, 8080]);
  const [customPortInput, setCustomPortInput] = useState('');
  
  // Scanning States
  const [scanning, setScanning] = useState(false);
  const [scanLogs, setScanLogs] = useState([]);
  const [scanResults, setScanResults] = useState(null);
  
  const consoleEndRef = useRef(null);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [scanLogs]);

  const toggleTarget = (ip) => {
    if (selectedTargets.includes(ip)) {
      setSelectedTargets(prev => prev.filter(t => t !== ip));
    } else {
      setSelectedTargets(prev => [...prev, ip]);
    }
  };

  const togglePort = (port) => {
    if (selectedPorts.includes(port)) {
      setSelectedPorts(prev => prev.filter(p => p !== port));
    } else {
      setSelectedPorts(prev => [...prev, port]);
    }
  };

  const addCustomPort = () => {
    const portNum = parseInt(customPortInput);
    if (!isNaN(portNum) && portNum > 0 && portNum <= 65535) {
      if (!selectedPorts.includes(portNum)) {
        setSelectedPorts(prev => [...prev, portNum].sort((a,b) => a - b));
      }
      setCustomPortInput('');
    }
  };

  const handleStartScan = async () => {
    if (scanning) return;
    setScanning(true);
    setScanLogs([]);
    setScanResults(null);

    const endpoints = {
      simulate: 'http://localhost:5000/api/scan/simulate',
      live: 'http://localhost:5000/api/scan/live'
    };

    const targetList = scanMode === 'simulate' ? selectedTargets : [liveTargetInput];
    
    setScanLogs(prev => [...prev, `[START] Preparing probe sequence for: ${targetList.join(', ')}...`]);

    try {
      // Small visual delay before actual API request to build hacker aesthetics
      await new Promise(r => setTimeout(r, 800));
      
      const response = await fetch(endpoints[scanMode], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targets: targetList,
          ports: selectedPorts
        })
      });

      if (!response.ok) {
        throw new Error('Vulnerability scanning engine reported failure.');
      }

      const data = await response.json();
      
      // Feed logs sequentially to terminal for an authentic command-line feel
      for (const logLine of data.logs) {
        setScanLogs(prev => [...prev, logLine]);
        await new Promise(r => setTimeout(r, 200));
      }

      setScanResults(data.results);
      
      // Store all runs in global scan history
      data.results.forEach(res => {
        addScanToHistory(res);
      });
      
      setScanLogs(prev => [...prev, `[SUCCESS] Scanning sequence completed successfully. Output recorded.`]);
    } catch (error) {
      console.error(error);
      setScanLogs(prev => [...prev, `[ERROR] CRITICAL: ${error.message}`]);
    } finally {
      setScanning(false);
    }
  };

  // Severity labels styling helpers
  const getSeverityStyle = (severity) => {
    const styles = {
      CRITICAL: { bg: 'rgba(213, 0, 0, 0.15)', text: 'var(--color-critical)' },
      HIGH: { bg: 'rgba(255, 87, 34, 0.15)', text: 'var(--color-high)' },
      MEDIUM: { bg: 'rgba(255, 179, 0, 0.15)', text: 'var(--color-medium)' },
      LOW: { bg: 'rgba(0, 230, 118, 0.15)', text: 'var(--color-low)' }
    };
    return styles[severity] || { bg: 'rgba(255,255,255,0.05)', text: 'var(--text-secondary)' };
  };

  return (
    <div style={styles.container}>
      <div style={styles.viewHeader}>
        <div>
          <h2 style={styles.title} className="glow-cyan">Vulnerability Scanner Console</h2>
          <p style={styles.desc}>Probe targets, analyze service headers/banners, and extract matching CVE vulnerabilities.</p>
        </div>
        
        {/* Toggle between live scan and mock simulation */}
        <div style={styles.tabButtons}>
          <button
            onClick={() => setScanMode('simulate')}
            style={{ ...styles.modeTab, ...(scanMode === 'simulate' ? styles.modeTabActive : {}) }}
          >
            Virtual Lab (Simulation)
          </button>
          <button
            onClick={() => setScanMode('live')}
            style={{ ...styles.modeTab, ...(scanMode === 'live' ? styles.modeTabActive : {}) }}
            disabled={backendStatus !== 'online'}
            title={backendStatus !== 'online' ? 'Express scanning engine offline' : ''}
          >
            Live Target Grabber
          </button>
        </div>
      </div>

      <div style={styles.configGrid}>
        {/* Targets Configuration Panel */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>1. Target Selection</h3>
          
          {scanMode === 'simulate' ? (
            <div style={styles.simulationSelect}>
              <p style={styles.cardInstruction}>Choose virtual sandbox targets to scan:</p>
              
              <div style={styles.targetsList}>
                {[
                  { ip: '192.168.1.15', label: 'prod-db-cluster (Highly Vulnerable DB)' },
                  { ip: '192.168.1.42', label: 'dev-sandbox.local (Metabase & Tomcat Dev)' },
                  { ip: '192.168.1.1', label: 'gateway.local (Home Linux Gateway)' }
                ].map(item => (
                  <label key={item.ip} style={styles.targetLabel}>
                    <input
                      type="checkbox"
                      checked={selectedTargets.includes(item.ip)}
                      onChange={() => toggleTarget(item.ip)}
                      style={styles.checkbox}
                    />
                    <div>
                      <strong style={{ fontFamily: 'var(--font-mono)' }}>{item.ip}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>{item.label}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div style={styles.liveInputGroup}>
              <p style={styles.cardInstruction}>Specify target IP or domain host name:</p>
              <input
                type="text"
                value={liveTargetInput}
                onChange={(e) => setLiveTargetInput(e.target.value)}
                style={styles.textInput}
                placeholder="e.g. localhost, 127.0.0.1"
              />
              <span style={styles.disclaimer}>⚠️ Safety Notice: Scanning is restricted to local addresses and authorized interfaces.</span>
            </div>
          )}
        </div>

        {/* Ports Configuration Panel */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>2. Ports to Audit</h3>
          <p style={styles.cardInstruction}>Toggle standard TCP service ports:</p>
          
          <div style={styles.portsGrid}>
            {[21, 22, 53, 80, 445, 3306, 8009, 8080].map(port => {
              const labels = { 21: 'FTP', 22: 'SSH', 53: 'DNS', 80: 'HTTP', 445: 'SMB', 3306: 'MySQL', 8009: 'AJP', 8080: 'HTTP-Alt' };
              const isChecked = selectedPorts.includes(port);
              return (
                <button
                  key={port}
                  onClick={() => togglePort(port)}
                  style={{ ...styles.portPill, ...(isChecked ? styles.portPillActive : {}) }}
                >
                  <span style={{ fontWeight: 'bold' }}>{port}</span>
                  <span style={{ fontSize: '0.75rem', color: isChecked ? 'rgba(0,0,0,0.6)' : 'var(--text-muted)' }}>{labels[port]}</span>
                </button>
              );
            })}
          </div>

          <div style={styles.customPortRow}>
            <input
              type="number"
              placeholder="Custom Port"
              value={customPortInput}
              onChange={(e) => setCustomPortInput(e.target.value)}
              style={styles.customPortInput}
            />
            <button onClick={addCustomPort} style={styles.addPortBtn}>Add</button>
          </div>
        </div>
      </div>

      {/* Start Action Panel */}
      <div style={styles.actionRow}>
        <button
          className="glow-btn-cyan"
          onClick={handleStartScan}
          disabled={scanning || (scanMode === 'simulate' && selectedTargets.length === 0) || backendStatus === 'offline'}
          style={styles.scanBtn}
        >
          {scanning ? 'Audit In Progress...' : 'Initiate Security Audit'}
        </button>
      </div>

      {/* Real-time Glowing Terminal Console */}
      <div className="glass-panel" style={styles.terminalContainer}>
        <div style={styles.terminalHeader}>
          <div style={styles.terminalControls}>
            <span style={{ ...styles.dot, backgroundColor: '#ff5f56' }}></span>
            <span style={{ ...styles.dot, backgroundColor: '#ffbd2e' }}></span>
            <span style={{ ...styles.dot, backgroundColor: '#27c93f' }}></span>
          </div>
          <span style={styles.terminalTitle}>bash - drzeroday-engineconsole</span>
        </div>

        <div style={styles.terminalLogs}>
          {scanLogs.length === 0 ? (
            <div style={styles.terminalPlaceholder}>
              <span>&gt;_ Dr.ZeroDay threat terminal is idle. Ready to grab network signatures...</span>
            </div>
          ) : (
            scanLogs.map((log, index) => {
              let logColor = '#00f0ff';
              if (log.includes('[ALERT]') || log.includes('WARNING')) logColor = 'var(--color-critical)';
              else if (log.includes('[BANNER]')) logColor = 'var(--accent-purple)';
              else if (log.includes('[SUCCESS]')) logColor = 'var(--color-low)';
              else if (log.includes('[ERROR]')) logColor = 'var(--color-critical)';
              
              return (
                <div key={index} style={{ ...styles.terminalLine, color: logColor }}>
                  <span style={styles.termPrompt}>$</span> {log}
                </div>
              );
            })
          )}
          <div ref={consoleEndRef}></div>
        </div>
      </div>

      {/* Audited Scanner Results Output */}
      {scanResults && (
        <div style={styles.resultsWrapper}>
          <h3 style={styles.resultsTitle} className="glow-cyan">Audited Vulnerabilities & Services</h3>
          
          {scanResults.map((targetRes) => {
            const openServices = targetRes.services.filter(s => s.status === 'open');
            const vulnerabilitiesFound = openServices.reduce((acc, s) => acc + (s.vulnerabilities ? s.vulnerabilities.length : 0), 0);

            return (
              <div key={targetRes.ip} className="glass-card" style={styles.targetCard}>
                <div style={styles.targetHeader}>
                  <div>
                    <h4 style={styles.targetIp}>{targetRes.ip}</h4>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Host: {targetRes.hostname}</span>
                  </div>
                  <div style={styles.targetSummary}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>SERVICES OPEN: {openServices.length}</span>
                    <span style={{
                      ...styles.vulnCounter,
                      backgroundColor: vulnerabilitiesFound > 0 ? 'rgba(213,0,0,0.15)' : 'rgba(0,230,118,0.15)',
                      color: vulnerabilitiesFound > 0 ? 'var(--color-critical)' : 'var(--color-low)'
                    }}>
                      {vulnerabilitiesFound} Threat{vulnerabilitiesFound !== 1 ? 's' : ''} Identified
                    </span>
                  </div>
                </div>

                {/* Services details lists */}
                <div style={styles.servicesList}>
                  {targetRes.services.map((srv) => (
                    <div key={srv.port} style={styles.serviceItem}>
                      <div style={styles.serviceHeader}>
                        <div style={styles.portLabel}>
                          <span style={styles.portBadge}>{srv.port}</span>
                          <span style={{ fontSize: '0.9rem', color: srv.status === 'open' ? 'var(--color-low)' : 'var(--text-muted)' }}>
                            {srv.status.toUpperCase()}
                          </span>
                        </div>
                        {srv.banner && (
                          <div style={styles.bannerContainer}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>BANNER:</span>
                            <span style={styles.bannerText}>{srv.banner}</span>
                          </div>
                        )}
                      </div>

                      {/* Matching vulnerability cards */}
                      {srv.vulnerabilities && srv.vulnerabilities.length > 0 && (
                        <div style={styles.vulnerabilitiesList}>
                          {srv.vulnerabilities.map((vuln) => {
                            const sevStyle = getSeverityStyle(vuln.severity);
                            return (
                              <div key={vuln.id} style={styles.vulnCard}>
                                <div style={styles.vulnCardHeader}>
                                  <div style={styles.vulnMeta}>
                                    <span style={{ ...styles.severityBadge, backgroundColor: sevStyle.bg, color: sevStyle.text }}>
                                      {vuln.severity} ({vuln.cvss})
                                    </span>
                                    <strong style={{ fontSize: '0.95rem' }}>{vuln.name}</strong>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{vuln.cve_id}</span>
                                  </div>
                                </div>
                                <p style={styles.vulnDesc}>{vuln.description}</p>
                                
                                <div style={styles.vulnMitigation}>
                                  <span style={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>REMEDIATION:</span>
                                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>{vuln.remediation}</p>
                                </div>

                                <button
                                  className="glow-btn-purple"
                                  onClick={() => setActiveTab('academy')}
                                  style={styles.triageBtn}
                                >
                                  Triage & Draft Disclosure &rarr;
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  viewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '16px'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700'
  },
  desc: {
    color: 'var(--text-secondary)',
    fontSize: '0.95rem'
  },
  tabButtons: {
    display: 'flex',
    gap: '10px',
    background: 'rgba(255,255,255,0.02)',
    padding: '6px',
    borderRadius: '12px',
    border: '1px solid var(--glass-border)'
  },
  modeTab: {
    padding: '8px 16px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    outline: 'none'
  },
  modeTabActive: {
    background: 'rgba(0, 240, 255, 0.1)',
    color: 'var(--accent-cyan)'
  },
  configGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    '@media(max-width: 800px)': {
      gridTemplateColumns: '1fr'
    }
  },
  card: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: '600'
  },
  cardInstruction: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)'
  },
  simulationSelect: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  targetsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  targetLabel: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.02)',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid var(--glass-border)',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  checkbox: {
    cursor: 'pointer',
    width: '16px',
    height: '16px'
  },
  liveInputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  textInput: {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.95rem',
    outline: 'none'
  },
  disclaimer: {
    fontSize: '0.75rem',
    color: 'var(--color-medium)'
  },
  portsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '8px'
  },
  portPill: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '10px 4px',
    borderRadius: '8px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  portPillActive: {
    background: 'var(--accent-cyan)',
    color: '#000',
    borderColor: 'var(--accent-cyan)'
  },
  customPortRow: {
    display: 'flex',
    gap: '8px',
    marginTop: '12px'
  },
  customPortInput: {
    flexGrow: 1,
    padding: '10px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)',
    outline: 'none'
  },
  addPortBtn: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--glass-border)',
    borderRadius: '8px',
    padding: '0 18px',
    color: 'var(--text-primary)',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'center'
  },
  scanBtn: {
    padding: '14px 40px',
    borderRadius: '10px',
    fontSize: '1.05rem',
    fontWeight: '700',
    cursor: 'pointer'
  },
  terminalContainer: {
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '12px',
    overflow: 'hidden',
    height: '240px'
  },
  terminalHeader: {
    background: '#181b28',
    padding: '8px 16px',
    display: 'flex',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.05)'
  },
  terminalControls: {
    display: 'flex',
    gap: '6px'
  },
  dot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%'
  },
  terminalTitle: {
    margin: '0 auto',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-mono)'
  },
  terminalLogs: {
    background: '#0c0d15',
    flexGrow: 1,
    padding: '16px',
    overflowY: 'auto',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    lineHeight: '1.5'
  },
  terminalPlaceholder: {
    color: 'var(--text-muted)'
  },
  terminalLine: {
    marginBottom: '6px',
    display: 'flex',
    gap: '8px'
  },
  termPrompt: {
    color: 'var(--text-muted)'
  },
  resultsWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '20px'
  },
  resultsTitle: {
    fontSize: '1.3rem',
    fontWeight: '600'
  },
  targetCard: {
    padding: '24px'
  },
  targetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    paddingBottom: '16px',
    marginBottom: '16px'
  },
  targetIp: {
    fontSize: '1.25rem',
    fontFamily: 'var(--font-mono)',
    fontWeight: '700'
  },
  targetSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  vulnCounter: {
    padding: '6px 12px',
    borderRadius: '30px',
    fontWeight: 'bold',
    fontSize: '0.8rem'
  },
  servicesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  serviceItem: {
    background: 'rgba(255,255,255,0.01)',
    border: '1px solid rgba(255,255,255,0.03)',
    borderRadius: '10px',
    padding: '16px'
  },
  serviceHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px'
  },
  portLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  portBadge: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--glass-border)',
    color: 'var(--accent-cyan)',
    fontFamily: 'var(--font-mono)',
    fontWeight: 'bold',
    fontSize: '0.9rem',
    padding: '4px 10px',
    borderRadius: '6px'
  },
  bannerContainer: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  bannerText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    background: 'rgba(0,0,0,0.2)',
    padding: '4px 8px',
    borderRadius: '4px',
    color: '#fff',
    maxWidth: '360px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  vulnerabilitiesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '14px'
  },
  vulnCard: {
    background: 'rgba(255, 255, 255, 0.02)',
    borderLeft: '4px solid var(--color-critical)',
    padding: '16px',
    borderRadius: '0 8px 8px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  vulnCardHeader: {
    display: 'flex',
    justifyContent: 'space-between'
  },
  vulnMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap'
  },
  severityBadge: {
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    fontFamily: 'var(--font-mono)'
  },
  vulnDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4'
  },
  vulnMitigation: {
    background: 'rgba(0,0,0,0.1)',
    padding: '12px',
    borderRadius: '6px',
    border: '1px solid rgba(255,255,255,0.03)'
  },
  triageBtn: {
    alignSelf: 'flex-start',
    marginTop: '8px',
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    cursor: 'pointer'
  }
};
