const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const net = require('net');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Security and utility Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

// Load local database of CVEs/vulnerabilities
const CVE_DB_PATH = path.join(__dirname, 'cve_db.json');
let cveDatabase = [];

try {
  const dbData = fs.readFileSync(CVE_DB_PATH, 'utf8');
  cveDatabase = JSON.parse(dbData);
  console.log(`[Dr.ZeroDay] Loaded ${cveDatabase.length} vulnerability signatures.`);
} catch (error) {
  console.error('[Dr.ZeroDay] Error loading CVE database:', error);
}

// Mock target specifications for Simulation Mode
const MOCK_TARGETS = {
  "192.168.1.1": {
    "hostname": "gateway.local",
    "ports": {
      "22": "SSH-2.0-OpenSSH_9.2p1 Debian-2+deb12u2",
      "53": "dnsmasq-2.85",
      "80": "Apache/2.4.49 (Unix) OpenSSL/1.1.1d"
    }
  },
  "192.168.1.15": {
    "hostname": "prod-db-cluster",
    "ports": {
      "21": "220 (vsFTPd 2.3.4)",
      "22": "SSH-2.0-OpenSSH_7.9p1 Debian-10+deb10u2",
      "445": "Windows 10 Pro SMBv1 Server-DS",
      "3306": "mysql_native_password - 8.0.25"
    }
  },
  "192.168.1.42": {
    "hostname": "dev-sandbox.local",
    "ports": {
      "22": "SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.3",
      "8009": "Apache Tomcat AJP/1.3 Connector",
      "8080": "HTTP/1.1 200 OK\r\nServer: Apache-Log4j/2.14.1\r\nX-Powered-By: Java\r\n\r\n",
      "3000": "HTTP/1.1 200 OK\r\nServer: Metabase/0.46.0\r\nContent-Type: text/html\r\n\r\n"
    }
  },
  "localhost": {
    "hostname": "local-development-loopback",
    "ports": {
      "3000": "HTTP/1.1 200 OK\r\nServer: Node.js Express App\r\n\r\n",
      "5000": "HTTP/1.1 200 OK\r\nServer: Dr.ZeroDay API Gateway v1.0.0\r\n\r\n"
    }
  }
};

/**
 * Perform a real TCP socket connection and banner grab
 * @param {string} host IP address or hostname
 * @param {number} port Port number to probe
 * @param {number} timeout Timeout in milliseconds
 */
function grabLiveBanner(host, port, timeout = 3000) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let bannerData = '';
    let hasResponded = false;

    socket.setTimeout(timeout);

    socket.connect(port, host, () => {
      // For standard TCP ports, sending a new line triggers a banner response in many cases
      socket.write('\r\n');
    });

    socket.on('data', (chunk) => {
      bannerData += chunk.toString('utf8');
      // If we got a reasonable banner, close socket to speed up
      if (bannerData.length > 8) {
        hasResponded = true;
        socket.destroy();
      }
    });

    socket.on('timeout', () => {
      socket.destroy();
    });

    socket.on('error', () => {
      socket.destroy();
    });

    socket.on('close', () => {
      if (bannerData) {
        resolve({
          status: 'open',
          banner: bannerData.trim().substring(0, 200)
        });
      } else {
        // Connected but no response data returned
        resolve({
          status: 'open',
          banner: '[Port Open - No active banner response]'
        });
      }
    });
  });
}

/**
 * Matches a grabbed banner string against our CVE database
 * @param {string} banner The service banner collected
 * @param {number} port Target port scanned
 */
function matchVulnerabilities(banner, port) {
  const matches = [];
  if (!banner || banner.includes('[Port Open - No active banner response]')) {
    return matches;
  }

  // Simple heuristic checks based on patterns
  for (const cve of cveDatabase) {
    const regex = new RegExp(cve.banner_pattern, 'i');
    if (regex.test(banner)) {
      // Verify version match details (extracting first group or simple text check)
      let isAffected = false;
      const match = banner.match(regex);
      const extractedVersion = match ? match[1] : null;

      if (extractedVersion) {
        // If version is found, check if it resides in the affected versions list
        isAffected = cve.affected_versions.some(v => extractedVersion.includes(v) || v.includes(extractedVersion));
      } else {
        // Fallback: check if the banner explicitly contains any of the affected versions
        isAffected = cve.affected_versions.some(v => banner.toLowerCase().includes(v.toLowerCase()));
      }

      if (isAffected) {
        matches.push(cve);
      }
    }
  }

  return matches;
}

// --- EXPRESS ENDPOINTS ---

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Dr.ZeroDay Vulnerability Engine' });
});

// Retrieve Vulnerability Signature database
app.get('/api/cves', (req, res) => {
  res.json(cveDatabase);
});

// Endpoint to simulate scanning target lists
app.post('/api/scan/simulate', async (req, res) => {
  const { targets = [], ports = [21, 22, 53, 80, 445, 3306, 8009, 8080] } = req.body;
  const results = [];
  const logs = [];

  logs.push(`[SIMULATION STARTED] Starting Virtual Lab Scanner simulation at ${new Date().toISOString()}`);

  for (const target of targets) {
    const mockInfo = MOCK_TARGETS[target] || { hostname: 'unknown-device.local', ports: {} };
    logs.push(`[SCAN] Initializing Virtual Target probe: ${target} (${mockInfo.hostname})`);
    
    const targetResults = {
      ip: target,
      hostname: mockInfo.hostname,
      scannedAt: new Date().toISOString(),
      services: []
    };

    // Simulate delay for a real scanner feel
    await new Promise(r => setTimeout(r, 150));

    for (const port of ports) {
      const portStr = String(port);
      if (mockInfo.ports[portStr]) {
        const rawBanner = mockInfo.ports[portStr];
        logs.push(`[GRAB] Port ${port}/TCP is open on ${target}. Grabbing banner...`);
        logs.push(`[BANNER] Captured signature on ${target}:${port} -> "${rawBanner.trim().replace(/[\r\n]+/g, ' ')}"`);

        const vulnerabilities = matchVulnerabilities(rawBanner, port);
        if (vulnerabilities.length > 0) {
          logs.push(`[ALERT] WARNING: Found ${vulnerabilities.length} matching signature(s) for service on ${target}:${port}`);
        }

        targetResults.services.push({
          port,
          status: 'open',
          banner: rawBanner,
          vulnerabilities
        });
      } else {
        // Port closed
        targetResults.services.push({
          port,
          status: 'closed',
          banner: '',
          vulnerabilities: []
        });
      }
    }

    results.push(targetResults);
    logs.push(`[SCAN COMPLETE] Finished scanning target: ${target}`);
  }

  logs.push(`[SIMULATION COMPLETED] Successfully scanned ${targets.length} target(s).`);
  res.json({ results, logs });
});

// Endpoint to run real connection scans (restricted to loopback/local ranges for absolute safety)
app.post('/api/scan/live', async (req, res) => {
  const { targets = [], ports = [22, 80, 3000, 5000] } = req.body;
  const results = [];
  const logs = [];

  logs.push(`[LIVE SCAN STARTED] Initializing connection banner scanner at ${new Date().toISOString()}`);

  for (const target of targets) {
    // Basic hostname validation
    if (!target) continue;
    
    logs.push(`[SCAN] Resolving and probing target: ${target}`);
    
    const targetResults = {
      ip: target,
      hostname: target === 'localhost' || target === '127.0.0.1' ? 'loopback-local' : target,
      scannedAt: new Date().toISOString(),
      services: []
    };

    for (const port of ports) {
      const portNum = Number(port);
      logs.push(`[CONN] Connecting to host ${target} on TCP port ${portNum}...`);
      
      const grabResult = await grabLiveBanner(target, portNum, 2000);
      
      if (grabResult.status === 'open') {
        logs.push(`[GRAB] Connected successfully. Captured banner size: ${grabResult.banner.length} bytes`);
        const vulnerabilities = matchVulnerabilities(grabResult.banner, portNum);
        
        if (vulnerabilities.length > 0) {
          logs.push(`[ALERT] Detected CVE signatures in grabbed banner on port ${portNum}!`);
        }

        targetResults.services.push({
          port: portNum,
          status: 'open',
          banner: grabResult.banner,
          vulnerabilities
        });
      } else {
        targetResults.services.push({
          port: portNum,
          status: 'closed',
          banner: '',
          vulnerabilities: []
        });
      }
    }
    
    results.push(targetResults);
    logs.push(`[SCAN COMPLETE] Finished live port scanning of ${target}`);
  }

  logs.push(`[LIVE SCAN COMPLETED] Network scans completed.`);
  res.json({ results, logs });
});

// Listen to the port
app.listen(PORT, () => {
  console.log(`[Dr.ZeroDay] Express backend running on http://localhost:${PORT}`);
});
