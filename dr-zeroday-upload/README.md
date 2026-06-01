# 🛡️ Dr.ZeroDay - Premium Vulnerability Scanner & Coordinated Disclosure Academy

**Dr.ZeroDay** is a lightweight network vulnerability scanner, service banner grabber, and signature match engine built with a modern glassmorphic dashboard interface. It includes an interactive education portal teaching Coordinated Responsible Disclosure and Vulnerability Triage basics. 

This project was built and launched as the **Internship Graduation Project** for **SyntechHub**.

---

## 🚀 Quick Start & How to Use

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v16.x or newer recommended).

### 2. Installation
Navigate into the project directory and install all root and workspace dependencies:
```bash
# Navigate to the project root folder
cd dr-zeroday

# Install dependencies for both frontend and backend automatically
npm install
npm --prefix frontend install
npm --prefix backend install
```

### 3. Launch Development Servers
Launch both the **Vite + React frontend (Port 3000)** and the **Express backend server (Port 5000)** concurrently with a single command:
```bash
npm run dev
```

Once running:
* 🖥️ **Frontend Dashboard**: Open [http://localhost:3000/](http://localhost:3000/) in your browser.
* ⚙️ **Vulnerability Engine**: Listens at [http://localhost:5000/api](http://localhost:5000/api).

---

## 🛠️ Step-by-Step Usage Guide

### Step 1: Check System Health
Open the dashboard and verify the **ENGINE: ONLINE** status badge in the top right. This confirms that the React client has successfully bridged connections with the backend scanning engine.

### Step 2: Run a Threat Scan
1. Navigate to the **Threat Scanner** tab in the sidebar.
2. Select your scan mode:
   * **Virtual Lab (Simulation)**: Safe sandbox targets with predefined vulnerabilities. Highly recommended for immediate educational testing!
   * **Live Target Grabber**: Performs a real connection banner grab on loopback/authorized addresses (e.g. `localhost`, `127.0.0.1`).
3. Toggle standard TCP service ports to audit or add a custom port.
4. Click **Initiate Security Audit**. Watch the glowing Unix-style terminal capture banners and identify matching vulnerabilities in real-time!

### Step 3: Analyze CVE Findings
Scroll down to the **Audited Vulnerabilities** list. Tap on any discovered threat card to see detailed CVE IDs, risk descriptions, and vendor remediation paths.

### Step 4: Triage & Score (CVSS Calculator)
1. Head to the **Disclosure Academy** tab.
2. Under the **CVSS v3.1 Calculator** tab, adjust base scores by selecting variables like *Attack Vector*, *Complexity*, *Scope*, or *Impact*. 
3. The base severity (Critical, High, Medium, Low) and standard vector string will recalculate dynamically on the fly.

### Step 5: Draft a Responsible Disclosure Report
1. Go to the **Draft Report Advisory** tab inside the Academy.
2. Fill out the target organization information, endpoint address, PoC reproduction steps, and mitigation advice.
3. Click **Compile Security Advisory** to render a professional, print-ready security report containing standard coordinate disclosure grace-periods (90 days) and Safe Harbor clauses.

### Step 6: Export Session Audits
Navigate to the **Scan History** tab. Here, you can review previous targets scanned and download official reports using:
* **Download TXT Report**: Clean, structured, human-readable summary.
* **Export JSON Data**: Standardized threat intelligence payload for sharing with security systems.

---

## 📚 Complete Feature Breakdown

Here is a complete breakdown of every feature built into **Dr.ZeroDay**:

---

### 1. Threat Intel Dashboard
* **Dynamic Risk Rating**: Automatically computes a global risk rating (from *SECURE* to *CRITICAL RISK*) based on the highest vulnerability severity detected during your session.
* **Session Metrics**: Tracks live statistics, including total probes run, vulnerabilities discovered, and TCP ports scanned.
* **Vulnerability Spread**: An interactive visual distribution chart displaying the breakdown of detected vulnerabilities across four severity tiers (Critical, High, Medium, Low).
* **Vulnerability Database Quick-Stat**: Displays the number of active signatures loaded in the engine with a shortcut to browse the collection.

---

### 2. Threat Scanner Console
* **Dual Scan Engine**:
  * **Virtual Lab (Simulation)**: Let's you safely probe mock targets (e.g., highly vulnerable database nodes or Linux gateways) to view realistic banner grabs and vulnerability matches instantly without making live connections.
  * **Live Target Grabber**: Employs the Express backend's raw Node.js TCP `net` sockets to connect to a target (like `localhost` or local VMs) and grab actual service banners.
* **Custom Ports Auditor**: Features a port manager where you can toggle standard ports (21 FTP, 22 SSH, 80 HTTP, 445 SMB, 3306 MySQL, 8080 Tomcat, etc.) or input custom TCP ports to scan.
* **Hacker-Aesthetic Terminal**: A scrolling, syntax-highlighted command terminal that prints connection sequences, captured banner strings, and CVE alerts in real-time.
* **Interactive Findings Cards**: Summarizes open ports, displays raw grabbed banners, and outputs detailed vulnerability blocks including CVSS vectors, severity badges, and remediation mitigation tips.

---

### 3. Vulnerability Signature Library
* **Global Search & Filter**: Easily search through the signature library by vulnerability name, CVE ID, or target service (e.g., Apache, OpenSSH, vsFTPd).
* **Regex Signature Inspection**: Shows the exact regular expression patterns that the scanner backend uses to parse grabbed banners.
* **Exploit Concepts (PoC)**: Teaches the underlying mechanics of how these famous vulnerabilities (like *regreSSHion*, *EternalBlue*, *Log4Shell*, or *Ghostcat*) are theoretically exploited.
* **Vendor Remediation Guides**: Outlines clear mitigation strategies and patching paths for each threat signature.

---

### 4. Coordinated Disclosure Academy
* **Dynamic CVSS v3.1 Calculator**: An interactive, metric-by-metric calculator. Toggling options for **Attack Vector (AV)**, **Complexity (AC)**, **Privileges (PR)**, **User Interaction (UI)**, **Scope (S)**, and **Impact metrics (C/I/A)** automatically recalculates the mathematical CVSS base score and updates the official vector string.
* **Responsible Disclosure Report Compiler**: An automated report builder. By specifying target details, a PoC, and remediation, the app outputs a standard, professional, copy-ready security advisory containing Coordinated Disclosure timelines (e.g. 90-day windows) and Safe Harbor clauses.
* **Disclosure Lessons**: Interactive educational modules covering the legalities of active port scanning, safe testing boundaries, and the ethics of Coordinated vs. Full Disclosure.

---

### 5. Session History & Report Exporters
* **Audit Registry**: Tracks and indexes every target scanned during your active session.
* **Multi-Format Exports**: 
  * **TXT Report**: Compiles a clean, highly structured plain-text audit summary.
  * **JSON Exporter**: Generates a standardized threat-intelligence JSON payload, suitable for importing directly into other security tools.

---

## ⚖️ Legal & Ethical Notice

Active network scanning, port probing, and banner grabbing against systems without prior, explicit written consent is unauthorized and may violate regional cyber laws (e.g., Computer Fraud and Abuse Act in the US). **Dr.ZeroDay** is built exclusively for ethical security research, authorized target audits, and educational instruction. Use **Virtual Lab (Simulation)** mode to safely explore security auditing and disclosure methods.
