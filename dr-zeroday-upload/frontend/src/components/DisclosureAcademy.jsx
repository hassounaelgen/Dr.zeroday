import React, { useState, useEffect } from 'react';

export default function DisclosureAcademy({ scanHistory }) {
  // Navigation inside Academy tabs: 'triage', 'lessons', 'advisor'
  const [academyTab, setAcademyTab] = useState('triage');

  // --- CVSS v3.1 Calculator State ---
  const [calcMetrics, setCalcMetrics] = useState({
    AV: 'N', // Attack Vector: Network (N), Adjacent (A), Local (L), Physical (P)
    AC: 'L', // Attack Complexity: Low (L), High (H)
    PR: 'N', // Privileges Required: None (N), Low (L), High (H)
    UI: 'N', // User Interaction: None (N), Required (R)
    S: 'U',  // Scope: Unchanged (U), Changed (C)
    C: 'H',  // Confidentiality: High (H), Low (L), None (N)
    I: 'H',  // Integrity: High (H), Low (L), None (N)
    A: 'H'   // Availability: High (H), Low (L), None (N)
  });
  const [computedScore, setComputedScore] = useState(9.8);
  const [computedSeverity, setComputedSeverity] = useState('CRITICAL');

  // Re-calculate score on metrics updates
  useEffect(() => {
    // A simplified standard CVSS v3.1 mathematical simulation to deliver realistic responses
    let score = 0;
    const weights = {
      AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
      AC: { L: 0.77, H: 0.44 },
      PR: {
        N: 0.85,
        L: calcMetrics.S === 'C' ? 0.68 : 0.62,
        H: calcMetrics.S === 'C' ? 0.5 : 0.27
      },
      UI: { N: 0.85, R: 0.62 },
      C: { H: 0.56, L: 0.22, N: 0 },
      I: { H: 0.56, L: 0.22, N: 0 },
      A: { H: 0.56, L: 0.22, N: 0 }
    };

    const exploitability = 8.22 * weights.AV[calcMetrics.AV] * weights.AC[calcMetrics.AC] * weights.PR[calcMetrics.PR] * weights.UI[calcMetrics.UI];
    
    // Impact sub score
    const iss = 1 - ((1 - weights.C[calcMetrics.C]) * (1 - weights.I[calcMetrics.I]) * (1 - weights.A[calcMetrics.A]));
    
    let impact = 0;
    if (calcMetrics.S === 'U') {
      impact = 6.42 * iss;
    } else {
      impact = 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15);
    }

    if (impact <= 0) {
      score = 0;
    } else if (calcMetrics.S === 'U') {
      score = Math.min(impact + exploitability, 10);
    } else {
      score = Math.min(1.08 * (impact + exploitability), 10);
    }

    score = Math.round(score * 10) / 10;
    setComputedScore(score);

    let sev = 'NONE';
    if (score >= 9.0) sev = 'CRITICAL';
    else if (score >= 7.0) sev = 'HIGH';
    else if (score >= 4.0) sev = 'MEDIUM';
    else if (score >= 0.1) sev = 'LOW';
    setComputedSeverity(sev);

  }, [calcMetrics]);

  // --- Responsible Disclosure Advisory Generator State ---
  const [disclosureForm, setDisclosureForm] = useState({
    recipient: 'security@example.com',
    organization: 'Example Target Org',
    vulnerabilityName: 'vsFTPd 2.3.4 Backdoor Signature Detected',
    cveId: 'CVE-2011-2523',
    discoveredAt: '127.0.0.1:21',
    severity: 'CRITICAL',
    poc: '1. Establish TCP connection to port 21\n2. Send USER string ending in smiley face: :)',
    mitigation: 'Upgrade to verified package or migrate to vsftpd 2.3.5+',
    safeHarborAccepted: true,
    reporterName: 'Security Researcher'
  });

  const [generatedMarkdown, setGeneratedMarkdown] = useState('');

  const generateReport = () => {
    const report = `### SECURITY ADVISORY REPORT
**TO**: Security Operations Team (${disclosureForm.organization})
**CC**: Coordinator Contact (${disclosureForm.recipient})
**DATE**: ${new Date().toLocaleDateString()}
**REPORTER**: ${disclosureForm.reporterName}

---

#### 1. EXECUTIVE SUMMARY
A vulnerability audits session has identified a security exposure within systems associated with "${disclosureForm.organization}". This exposure relates to:
**${disclosureForm.vulnerabilityName}** (${disclosureForm.cveId}) at endpoint \`${disclosureForm.discoveredAt}\`.
Assessed Severity Level: **${disclosureForm.severity}** (CVSS Vector details included below).

#### 2. TECHNICAL DETAIL & POINTERS
The active target banner matched signatures for:
* **Vulnerability Identifier**: ${disclosureForm.cveId}
* **Vulnerable Endpoint**: ${disclosureForm.discoveredAt}

**Vulnerability Description**:
The service banner grabbed returned markers identifying software versions with known exploits or backdoors. 

#### 3. STEP-BY-STEP PROOF OF CONCEPT (PoC)
To safely reproduce the threat indicators, execute the following actions:
\`\`\`text
${disclosureForm.poc}
\`\`\`

#### 4. RECOMMENDED FIX / REMEDIATION
${disclosureForm.mitigation}

---

#### 5. COORDINATED TIMELINE & DISCLOSURE POLICY
As part of responsible disclosure best practices:
1. This advisory is transmitted **privately** to provide the security team with adequate time to triage and remediate.
2. We adhere to a standard **90-day grace period** before publishing general technical writeups.
3. If remediation requires extended timelines, please notify us to align coordinate releases.

#### 6. SAFE HARBOR CLAUSE
This activity was performed in good faith within safe testing boundaries. No data was exfiltrated, and no services were disrupted. Thank you for your partnership in keeping users secure!`;

    setGeneratedMarkdown(report);
    setAcademyTab('report-view');
  };

  const getMetricLabel = (key, val) => {
    const labels = {
      AV: { N: 'Network (Remote Exploitable)', A: 'Adjacent Network', L: 'Local System', P: 'Physical access required' },
      AC: { L: 'Low (Simple target state)', H: 'High (Complex race conditions / timing required)' },
      PR: { N: 'None (Unauthenticated)', L: 'Low (Basic permissions)', H: 'High (Admin / Operator)' },
      UI: { N: 'None (No user click)', R: 'Required (Victim click/interaction)' },
      S: { U: 'Unchanged (Same sandbox / host)', C: 'Changed (Escape sandbox / container)' },
      C: { H: 'High (Full file system exposure)', L: 'Low (Minor leak)', N: 'None' },
      I: { H: 'High (Modify server config / database)', L: 'Low (Minor write)', N: 'None' },
      A: { H: 'High (Crash server / DoS)', L: 'Low (Minor performance impact)', N: 'None' }
    };
    return labels[key][val] || val;
  };

  return (
    <div style={styles.container}>
      <div style={styles.viewHeader}>
        <div>
          <h2 style={styles.title} className="glow-cyan">Responsible Disclosure & Triage Academy</h2>
          <p style={styles.desc}>Learn security ethics, calculate CVSS scores dynamically, and draft professional disclosure reports.</p>
        </div>

        <div style={styles.tabButtons}>
          <button
            onClick={() => setAcademyTab('triage')}
            style={{ ...styles.modeTab, ...(academyTab === 'triage' ? styles.modeTabActive : {}) }}
          >
            CVSS v3.1 Calculator
          </button>
          <button
            onClick={() => setAcademyTab('lessons')}
            style={{ ...styles.modeTab, ...(academyTab === 'lessons' ? styles.modeTabActive : {}) }}
          >
            Responsible Disclosure
          </button>
          <button
            onClick={() => setAcademyTab('advisor')}
            style={{ ...styles.modeTab, ...(academyTab === 'advisor' ? styles.modeTabActive : {}) }}
          >
            Draft Report Advisory
          </button>
        </div>
      </div>

      {/* Calculator Tab */}
      {academyTab === 'triage' && (
        <div style={styles.calculatorLayout}>
          <div style={styles.metricForm}>
            <h3 style={styles.sectionTitle}>Compute Vulnerability Metrics</h3>
            
            <div style={styles.metricsGrid}>
              {[
                { key: 'AV', title: 'Attack Vector (AV)', options: ['N', 'A', 'L', 'P'] },
                { key: 'AC', title: 'Attack Complexity (AC)', options: ['L', 'H'] },
                { key: 'PR', title: 'Privileges Required (PR)', options: ['N', 'L', 'H'] },
                { key: 'UI', title: 'User Interaction (UI)', options: ['N', 'R'] },
                { key: 'S', title: 'Scope (S)', options: ['U', 'C'] },
                { key: 'C', title: 'Confidentiality Impact (C)', options: ['H', 'L', 'N'] },
                { key: 'I', title: 'Integrity Impact (I)', options: ['H', 'L', 'N'] },
                { key: 'A', title: 'Availability Impact (A)', options: ['H', 'L', 'N'] }
              ].map(group => (
                <div key={group.key} className="glass-card" style={styles.metricCard}>
                  <strong style={styles.metricCardTitle}>{group.title}</strong>
                  <div style={styles.optionsRow}>
                    {group.options.map(opt => (
                      <button
                        key={opt}
                        onClick={() => setCalcMetrics(prev => ({ ...prev, [group.key]: opt }))}
                        style={{
                          ...styles.metricBtn,
                          ...(calcMetrics[group.key] === opt ? styles.metricBtnActive : {})
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <span style={styles.optLabel}>{getMetricLabel(group.key, calcMetrics[group.key])}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Calculator Output side card */}
          <div className="glass-card" style={styles.calculatorOutputCard}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>CVSS v3.1 BASE SCORE</span>
            
            <div style={styles.scoreCircle}>
              <h2 style={styles.scoreVal}>{computedScore}</h2>
              <span style={{
                ...styles.sevBadge,
                color: computedSeverity === 'CRITICAL' || computedSeverity === 'HIGH' ? 'var(--color-critical)' : 'var(--color-low)'
              }}>
                {computedSeverity}
              </span>
            </div>

            <div style={styles.vectorString}>
              <strong>VECTOR STRING:</strong>
              <code>CVSS:3.1/AV:{calcMetrics.AV}/AC:{calcMetrics.AC}/PR:{calcMetrics.PR}/UI:{calcMetrics.UI}/S:{calcMetrics.S}/C:{calcMetrics.C}/I:{calcMetrics.I}/A:{calcMetrics.A}</code>
            </div>

            <div style={styles.calculatorExplainer}>
              <strong>Triage Assessment:</strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {computedScore >= 9.0 ? 'Critical threat requiring immediate shutdown or hotfix implementation.' :
                 computedScore >= 7.0 ? 'High severity. Target must be mitigated in next patch cycle.' :
                 'Medium/Low threat. Schedule for regular maintenance window.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Responsible Disclosure Lessons Tab */}
      {academyTab === 'lessons' && (
        <div style={styles.lessonsContainer}>
          <div className="glass-card" style={styles.lessonBlock}>
            <h3 style={styles.sectionTitle}>1. Coordinated vs Full Disclosure</h3>
            <p style={styles.lessonText}>
              Security research depends on trust. Coordinated Vulnerability Disclosure (CVD) requires researchers to disclose newly discovered exposures private-first directly to software authors or coordinators (like CERT/CC) to allow them time to engineer patches before a public writeup.
            </p>
            <div style={styles.comparisonBox}>
              <div style={styles.comparerCol}>
                <strong style={{ color: 'var(--color-low)' }}>Coordinated Disclosure (Ethical)</strong>
                <ul style={styles.comparerList}>
                  <li>Protects users from active exploitation.</li>
                  <li>Allows vendors to test and release safe patches.</li>
                  <li>Maintains safe harbor and legal protection.</li>
                </ul>
              </div>
              <div style={styles.comparerCol}>
                <strong style={{ color: 'var(--color-critical)' }}>Full Disclosure (High Risk)</strong>
                <ul style={styles.comparerList}>
                  <li>Exposes all users immediately.</li>
                  <li>Forces vendors into chaotic emergency cycles.</li>
                  <li>Can lead to criminal or civil legal actions.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="glass-card" style={styles.lessonBlock}>
            <h3 style={styles.sectionTitle}>2. Ethics of Active Scanning</h3>
            <p style={styles.lessonText}>
              Active banner grabbing, port connections, or vulnerability auditing are legally sensitive. 
              Always scan hosts only within sandboxes, private networks, or where you hold explicit written consent (e.g. Bug Bounty programs). 
              Executing active audits against infrastructure you do not own constitutes an illegal probe in many jurisdictions.
            </p>
          </div>
        </div>
      )}

      {/* Advisory Generator Tab */}
      {academyTab === 'advisor' && (
        <div className="glass-card" style={styles.advisoryFormCard}>
          <h3 style={styles.sectionTitle}>Draft a Coordinated Advisory</h3>
          <p style={styles.desc}>Formulate a professional security report to safely communicate vulnerability details with IT engineers.</p>
          
          <div style={styles.formGrid}>
            <div style={styles.formCol}>
              <label style={styles.formLabel}>Target Organization</label>
              <input
                type="text"
                value={disclosureForm.organization}
                onChange={e => setDisclosureForm(prev => ({ ...prev, organization: e.target.value }))}
                style={styles.formInput}
              />
            </div>
            
            <div style={styles.formCol}>
              <label style={styles.formLabel}>Private Contact E-mail</label>
              <input
                type="email"
                value={disclosureForm.recipient}
                onChange={e => setDisclosureForm(prev => ({ ...prev, recipient: e.target.value }))}
                style={styles.formInput}
              />
            </div>

            <div style={styles.formCol}>
              <label style={styles.formLabel}>Vulnerability Title</label>
              <input
                type="text"
                value={disclosureForm.vulnerabilityName}
                onChange={e => setDisclosureForm(prev => ({ ...prev, vulnerabilityName: e.target.value }))}
                style={styles.formInput}
              />
            </div>

            <div style={styles.formCol}>
              <label style={styles.formLabel}>Vulnerable Endpoint / Host IP</label>
              <input
                type="text"
                value={disclosureForm.discoveredAt}
                onChange={e => setDisclosureForm(prev => ({ ...prev, discoveredAt: e.target.value }))}
                style={styles.formInput}
              />
            </div>

            <div style={styles.formColFull}>
              <label style={styles.formLabel}>Reproducible Steps (Proof of Concept)</label>
              <textarea
                value={disclosureForm.poc}
                onChange={e => setDisclosureForm(prev => ({ ...prev, poc: e.target.value }))}
                style={styles.formTextarea}
              />
            </div>

            <div style={styles.formColFull}>
              <label style={styles.formLabel}>Remediation Recommendation</label>
              <input
                type="text"
                value={disclosureForm.mitigation}
                onChange={e => setDisclosureForm(prev => ({ ...prev, mitigation: e.target.value }))}
                style={styles.formInput}
              />
            </div>
          </div>

          <button className="glow-btn-cyan" onClick={generateReport} style={styles.generateBtn}>
            Compile Security Advisory
          </button>
        </div>
      )}

      {/* Generated Markdown Preview Tab */}
      {academyTab === 'report-view' && (
        <div className="glass-card" style={styles.previewCard}>
          <div style={styles.previewHeader}>
            <h3 style={styles.sectionTitle}>Draft Advisory Markdown</h3>
            <button className="glow-btn-purple" onClick={() => setAcademyTab('advisor')} style={styles.editBtn}>
              &larr; Back to Form
            </button>
          </div>
          <pre style={styles.markdownCode}>{generatedMarkdown}</pre>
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
    fontSize: '0.95rem',
    lineHeight: '1.4'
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
  calculatorLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 340px',
    gap: '20px',
    '@media(max-width: 900px)': {
      gridTemplateColumns: '1fr'
    }
  },
  metricForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '600'
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    '@media(max-width: 600px)': {
      gridTemplateColumns: '1fr'
    }
  },
  metricCard: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  metricCardTitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)'
  },
  optionsRow: {
    display: 'flex',
    gap: '6px'
  },
  metricBtn: {
    flexGrow: 1,
    padding: '8px 4px',
    border: '1px solid var(--glass-border)',
    background: 'rgba(255,255,255,0.01)',
    color: 'var(--text-secondary)',
    borderRadius: '6px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    outline: 'none'
  },
  metricBtnActive: {
    background: 'var(--accent-purple)',
    color: '#fff',
    borderColor: 'var(--accent-purple)',
    boxShadow: '0 0 10px rgba(189,0,255,0.3)'
  },
  optLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  calculatorOutputCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    height: 'fit-content'
  },
  scoreCircle: {
    width: '160px',
    height: '160px',
    borderRadius: '50%',
    border: '4px solid var(--accent-cyan)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0, 240, 255, 0.02)',
    boxShadow: '0 0 20px rgba(0, 240, 255, 0.15)'
  },
  scoreVal: {
    fontSize: '3rem',
    fontWeight: '800',
    fontFamily: 'var(--font-mono)'
  },
  sevBadge: {
    fontSize: '0.85rem',
    fontWeight: 'bold',
    letterSpacing: '1px'
  },
  vectorString: {
    background: 'rgba(0,0,0,0.2)',
    padding: '12px',
    borderRadius: '8px',
    width: '100%',
    textAlign: 'center',
    fontSize: '0.8rem'
  },
  calculatorExplainer: {
    fontSize: '0.85rem',
    borderTop: '1px solid rgba(255,255,255,0.05)',
    paddingTop: '16px',
    width: '100%'
  },
  lessonsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  lessonBlock: {
    padding: '24px'
  },
  lessonText: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
    marginTop: '12px'
  },
  comparisonBox: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginTop: '20px',
    '@media(max-width: 600px)': {
      gridTemplateColumns: '1fr'
    }
  },
  comparerCol: {
    background: 'rgba(0,0,0,0.2)',
    padding: '16px',
    borderRadius: '10px',
    border: '1px solid var(--glass-border)'
  },
  comparerList: {
    listStyleType: 'square',
    paddingLeft: '20px',
    marginTop: '10px',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  advisoryFormCard: {
    padding: '24px'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginTop: '20px',
    '@media(max-width: 600px)': {
      gridTemplateColumns: '1fr'
    }
  },
  formCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  formColFull: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    gridColumn: '1 / span 2',
    '@media(max-width: 600px)': {
      gridColumn: 'auto'
    }
  },
  formLabel: {
    fontSize: '0.85rem',
    fontWeight: 'bold',
    color: 'var(--text-secondary)'
  },
  formInput: {
    padding: '12px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--glass-border)',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none'
  },
  formTextarea: {
    padding: '12px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--glass-border)',
    color: '#fff',
    fontSize: '0.95rem',
    fontFamily: 'var(--font-mono)',
    minHeight: '120px',
    outline: 'none',
    resize: 'vertical'
  },
  generateBtn: {
    marginTop: '20px',
    padding: '12px 30px',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  previewCard: {
    padding: '24px'
  },
  previewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    paddingBottom: '12px',
    marginBottom: '20px'
  },
  editBtn: {
    padding: '8px 16px',
    borderRadius: '6px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  markdownCode: {
    background: '#0c0d15',
    padding: '20px',
    borderRadius: '10px',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
    lineHeight: '1.5',
    color: 'var(--text-secondary)',
    whiteSpace: 'pre-wrap',
    border: '1px solid rgba(255,255,255,0.03)'
  }
};
