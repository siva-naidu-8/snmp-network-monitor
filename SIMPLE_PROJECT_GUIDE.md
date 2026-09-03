# Beginner-Friendly Guide: SNMP Network Monitor & Auto-Discovery System

---

## 1. What is this Project?

This project is a **Web-Based Network Monitoring System** built for a Computer Networks Mini-Project.

Imagine you are managing an IT network in a college or company with hundreds of devices (routers, switches, computers, printers). Manually checking if each device is working or overloaded takes too much time.

This project automates that job using a network protocol called **SNMP (Simple Network Management Protocol)**:
1. **Monitors network devices** automatically in real time.
2. **Collects health metrics** like CPU usage, Memory usage, Network traffic, and System Uptime.
3. **Discovers new devices** across an IP address range automatically.
4. **Receives emergency alert traps** whenever a device experiences a failure.
5. **Stores everything in a database** (Oracle 21c XE / H2) for historical charts and reporting.

---

## 2. Key Concepts Explained Simply

Before looking at the code, here are the 5 core networking terms you need to know for your project viva:

| Concept | Simple Analogy | Technical Explanation |
|---|---|---|
| **SNMP Agent** | A security guard inside a building who knows all the status details. | Software running on a router/switch/computer that listens for requests and reports system metrics. |
| **NMS (Manager)** | The Central Control Room (Our Spring Boot Web App). | The central application that requests data from Agents or receives alerts from them. |
| **OID (Object Identifier)** | A unique roll number for a student. | A standard numerical code (e.g. `1.3.6.1.2.1.1.5.0`) used to ask for a specific piece of information (like System Name). |
| **SNMP Polling (GET)** | Calling a friend every 30 seconds: *"Are you okay?"* | Periodic GET requests sent by the NMS to pull health data from devices. |
| **SNMP Trap** | A friend sending an emergency SOS message: *"Fire alert!"* | Unsolicited alert packet sent by a device to the NMS immediately when a fault happens. |

---

## 3. End-to-End Working Process (Step-by-Step)

Here is how data flows through the system from start to finish when the application runs:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          USER WEB BROWSER                               │
│        (HTML5 + CSS3 + Vanilla JavaScript + Chart.js Dashboard)         │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │  HTTP REST (JSON)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         SPRING BOOT BACKEND                             │
│                                                                         │
│  [ Controllers ] ──► [ Polling Engine ] ──► [ Trap Receiver (1162) ]    │
│                           │                        │                    │
└───────────────────────────┼────────────────────────┼────────────────────┘
                            │ SNMP GET               │ UDP Trap PDU
                            ▼                        ▼
               ┌──────────────────────────┐    ┌──────────────────────────┐
               │    MONITORED DEVICES     │    │   ORACLE / H2 DATABASE   │
               │ (Routers, Switches, PCs) │    │  (DEVICES, POLL, TRAPS)  │
               └──────────────────────────┘    └──────────────────────────┘
```

### Stage 1: Application Startup
1. Spring Boot starts the embedded **Apache Tomcat server** on port `8080`.
2. Spring Data JPA connects to the database (Oracle 21c XE / H2) and creates the tables: `DEVICES`, `POLL_RESULT`, and `TRAP_LOG`.
3. `TrapListenerService` starts a background thread listening for incoming UDP Trap notifications on port `1162`.
4. `PollingService` starts a background timer that executes every 30 seconds.

### Stage 2: Adding a Monitored Device
1. The user opens the **Device Management** page (`/devices.html`).
2. The user enters an IP address (e.g. `127.0.0.1`), Port (`1161` or `161`), and Community string (`public`).
3. JavaScript sends a `POST` request to `/api/devices`.
4. The backend saves the device details into the database and immediately executes an initial SNMP GET request to test if the device is `ONLINE` or `OFFLINE`.

### Stage 3: Automated & Manual Polling
1. Every 30 seconds (or when the user clicks **Poll Now**):
2. `SnmpService` builds an SNMP v2c `GET` PDU containing target OIDs:
   - `1.3.6.1.2.1.1.5.0` ── System Name
   - `1.3.6.1.2.1.1.1.0` ── System Description
   - `1.3.6.1.2.1.1.3.0` ── System Uptime
   - `1.3.6.1.2.1.1.6.0` ── System Location
   - `1.3.6.1.2.1.2.2.1.10.1` ── Inbound Traffic Octets
   - `1.3.6.1.2.1.2.2.1.16.1` ── Outbound Traffic Octets
3. The responses are parsed and saved into the `POLL_RESULT` database table.
4. If a device fails to respond within 2 seconds, its status is updated to `OFFLINE`.

### Stage 4: Live Visual Dashboard
1. The main dashboard (`index.html`) fetches summary metrics via `GET /api/dashboard/stats`.
2. It populates metric cards: Total Devices, Online Count, Offline Count, Total Polls, and Total Traps.
3. Chart.js draws 4 real-time interactive charts:
   - **Device Health Status** (Doughnut Chart)
   - **CPU Usage Trends** (Line Chart)
   - **Memory Usage Trends** (Line Chart)
   - **Network Traffic Octets** (Bar Chart)

### Stage 5: Receiving SNMP Traps (Asynchronous Alerts)
1. When a network node experiences an alert (e.g. Interface Down, Link Failure), it sends a UDP Trap packet to port `1162`.
2. `TrapListenerService.processPdu()` intercepts the packet, extracts the source IP, Trap OID, and message bindings.
3. The event is stored in the `TRAP_LOG` database table and instantly displayed on the **Trap Viewer** page (`/traps.html`).

### Stage 6: IP Range Auto-Discovery
1. The user opens the **Auto-Discovery** page (`/discovery.html`) and inputs a Start IP (e.g. `192.168.1.1`) and End IP (e.g. `192.168.1.10`).
2. `DiscoveryService` scans each IP address in sequence by issuing an SNMP GET for `sysName`.
3. Discovered active devices are rendered in a table with their latency in milliseconds.
4. Clicking **Add to Monitoring** registers the discovered device directly into the database.

---

## 4. Simplified Project File Map

Here is where every component lives in your code folder:

| File Name | Purpose / Role |
|---|---|
| `SnmpMonitorApplication.java` | Main entry point that launches the Spring Boot application. |
| `Device.java` | JPA Entity representing a monitored device in the database. |
| `PollResult.java` | JPA Entity representing an SNMP poll record. |
| `TrapLog.java` | JPA Entity representing an incoming Trap alert log. |
| `SnmpService.java` | Core SNMP4J wrapper handling UDP communication and GET PDUs. |
| `PollingService.java` | Scheduled service executing periodic background polling. |
| `TrapListenerService.java` | Background UDP listener thread listening on port 1162. |
| `DiscoveryService.java` | Subnet scanner iterating IP ranges to find active SNMP agents. |
| `DeviceRestController.java` | REST API handling CRUD operations for devices (`/api/devices`). |
| `DataController.java` | REST API serving chart statistics (`/api/dashboard/*`). |
| `TrapController.java` | REST API serving trap records (`/api/traps`). |
| `index.html` & `dashboard.js` | Main dashboard UI with health summary and Chart.js graphs. |
| `devices.html` & `devices.js` | Monitored device inventory management UI. |
| `monitoring.html` & `monitoring.js` | Live telemetry & OID values viewer. |
| `traps.html` & `traps.js` | SNMP Trap alert log viewer UI. |
| `discovery.html` & `discovery.js` | IP Range scanner UI. |

---

## 5. How to Demonstrate for Your Viva

### Step 1: Start the Application
Open PowerShell in project folder and run:
```powershell
.\mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=h2'
```

### Step 2: Open Browser
Go to **`http://localhost:8080/`**

### Step 3: Demonstration Steps for Examiner
1. **Show Dashboard**: Explain the live stat cards and Chart.js graphs.
2. **Add a Device**: Go to `Device Management`, add `127.0.0.1`, port `1161` (or `161`), community `public`. Show how the status turns `ONLINE` / `OFFLINE`.
3. **Show Live Telemetry**: Go to `Live Monitoring` and show OID values (System Name, Uptime, Description).
4. **Run Auto-Discovery**: Go to `Auto-Discovery`, enter Start IP `127.0.0.1` and End IP `127.0.0.1`, click **Start Scan**. Show how it discovers the local node and offers an **Add to Monitoring** button.
5. **Show Traps Page**: Go to `Trap Viewer` and explain how UDP port 1162 listens for push alerts.

---

## 6. Quick Viva Questions & Answers

**Q1: What is the main objective of this mini-project?**  
*Answer*: To build a web-based network management tool that uses SNMP to discover network devices, monitor health metrics, persist logs in a database, and capture asynchronous fault alerts.

**Q2: What version of SNMP does this system use?**  
*Answer*: SNMP v2c (Community string based authentication over UDP transport).

**Q3: Which library is used for SNMP communication in Java?**  
*Answer*: **SNMP4J**, a standard open-source Java library for SNMP v1/v2c/v3 communication.

**Q4: What is the difference between Polling and Traps?**  
*Answer*: **Polling** is periodic data pulling by the NMS manager (GET requests). **Traps** are unsolicited event notifications pushed by the device agent to the NMS manager when a fault occurs.

**Q5: Why did you use UDP port 1162 for Traps instead of 162?**  
*Answer*: Ports under 1024 require Administrator root privileges on Windows 11. Port 1162 allows non-privileged execution during project evaluation.

**Q6: How are charts generated on the frontend?**  
*Answer*: Using **Chart.js** via JavaScript REST API calls (`/api/dashboard/stats` and `/api/dashboard/chart-data`).
