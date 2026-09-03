# SNMP-Based Network Monitoring and Auto-Discovery System
**Computer Networks Mini-Project Documentation (B.Tech Information Technology)**

---

## 1. Project Title
**SNMP-Based Network Monitoring and Auto-Discovery System**

---

## 2. Abstract
Modern enterprise networks rely heavily on continuous, real-time monitoring of network nodes, devices, and interfaces. The **SNMP-Based Network Monitoring and Auto-Discovery System** is a lightweight, reliable, web-based management tool designed using Java 17, Spring Boot 3.2.0, SNMP4J, and Oracle Database 21c XE. It provides network administrators with real-time visibility into network node status, device telemetry, interface traffic, CPU/memory performance, auto-discovery of SNMP-enabled devices across IP ranges, and asynchronous fault event handling using SNMP Traps.

---

## 3. Introduction
Simple Network Management Protocol (SNMP) is an application-layer protocol widely used in IP networks to monitor and manage network devices such as routers, switches, servers, workstations, and printers. This system provides a unified web application dashboard designed for computer network students and administrators to manage SNMP v2c-enabled devices without over-engineering or complex infrastructure overhead.

---

## 4. Problem Statement
In traditional network setups:
1. Manual tracking of IP addresses and device status is prone to human error and delays.
2. Device outages remain unnoticed until end-users report failures.
3. Lack of unified visualization tools makes bandwidth and metric tracking difficult.
4. Asynchronous alerts (Traps) sent by network equipment are missed without a dedicated listener.

---

## 5. Existing System
Traditional systems rely on standard ping utilities or CLI tools like `traceroute` and `snmpget`:
- **Disadvantages**:
  - No database persistence for historical trend analysis.
  - Manual entry of every device IP.
  - Lack of asynchronous notification handling.
  - Command-line driven interfaces are hard for visual presentation and live reporting.

---

## 6. Proposed System
The proposed system addresses existing limitations by offering:
- Automated periodic SNMP polling (every 30 seconds).
- Oracle 21c XE persistent storage for devices, poll logs, and trap alerts.
- Automated IP range discovery scanning.
- UDP Trap listener on port 1162 for immediate fault capture.
- Responsive dark-themed HTML5/CSS3/Vanilla JS web dashboard with Chart.js visualization.

---

## 7. Objectives
1. Implement a web-based SNMP network monitoring application using Java 17 and Spring Boot 3.2.0.
2. Automate device status verification using SNMP GET requests for standard MIB-II OIDs.
3. Persist poll history and device attributes in Oracle Database 21c XE via Spring Data JPA.
4. Provide an IP range auto-discovery scanner to identify active SNMP agents.
5. Capture and store asynchronous SNMP Traps on UDP port 1162.

---

## 8. Scope
- Primary target: SNMP v1 and v2c enabled devices (routers, switches, workstations, SNMP Simulators).
- Operating environment: Windows 11 / Windows Server with Java 17 and Oracle 21c XE.
- Academic suitability: Designed specifically for B.Tech Computer Networks mini-project demonstration and viva examinations.

---

## 9. System Requirements
- **JDK**: Java 17 LTS
- **Build System**: Apache Maven / Maven Wrapper
- **Database**: Oracle Database 21c XE (`XEPDB1`, port 1521)
- **Web Browser**: Chrome, Edge, Firefox, or Safari

---

## 10. Hardware Requirements
- **Processor**: Dual-Core 2.0 GHz or higher (x86_64)
- **RAM**: 4 GB minimum (8 GB recommended for running Oracle XE alongside Spring Boot)
- **Disk Space**: 1 GB free storage space
- **Network Adapter**: Ethernet or Wi-Fi (IPv4 support)

---

## 11. Software Requirements
- **Operating System**: Windows 11 (64-bit)
- **Java Development Kit**: JDK 17
- **Database Server**: Oracle Database 21c XE
- **SNMP Simulator**: Any standard SNMP simulator or Windows SNMP Service (optional for testing on `127.0.0.1:1161`)

---

## 12. Technologies Used
- **Backend Framework**: Spring Boot 3.2.0 (Spring Web, Spring Data JPA)
- **Protocol Library**: SNMP4J version 3.7.7
- **Database & Persistence**: Oracle Database 21c XE, Hibernate 6.x
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+), Chart.js (v4)
- **Container / Server**: Embedded Apache Tomcat 10

---

## 13. System Architecture

```
[ Frontend Web Browser ]
 (HTML5 / JS / Chart.js)
        │  ▲
  HTTP  │  │ JSON
        ▼  │
[ Spring Boot Controller Layer ]
  - DeviceController / DeviceRestController
  - DataController / TrapController / DashboardController
        │  ▲
        ▼  │
[ Service Layer ]
  - SnmpService / PollingService
  - TrapListenerService / DiscoveryService
        │           │
        ▼           ▼
  [ SNMP4J ]    [ Spring Data JPA ]
        │           │
        ▼           ▼
[ Network Devices / ]  [ Oracle Database 21c XE ]
[ SNMP Simulator    ]  (DEVICES, POLL_RESULT, TRAP_LOG)
```

---

## 14. Module Description
1. **Module 1 — Device Management**: CRUD operations for network nodes (IP, Port, Community, Version).
2. **Module 2 — SNMP Auto-Discovery**: IP range scanner probing start/end IPs via SNMP GET.
3. **Module 3 — SNMP Monitoring**: Periodic polling engine querying standard MIB-II OIDs.
4. **Module 4 — Performance Monitoring**: Visualization of CPU, Memory, and Interface traffic octets.
5. **Module 5 — SNMP Trap Management**: Asynchronous UDP listener capturing incoming trap notifications.
6. **Module 6 — Dashboard and Visualization**: Responsive UI with metric cards, status badges, and Chart.js graphs.
7. **Module 7 — Database Management**: Oracle XE JPA entity mappings (`DEVICES`, `POLL_RESULT`, `TRAP_LOG`).

---

## 15. SNMP Architecture
SNMP operates based on a **Manager-Agent** architecture:
- **NMS (Network Management Station)**: Spring Boot application running SNMP4J.
- **SNMP Agent**: Software component running on monitored routers/switches/hosts responding to GET requests.
- **MIB (Management Information Base)**: Hierarchical tree structure containing data variables identified by Object Identifiers (OIDs).

---

## 16. SNMP GET Operation
1. The NMS sends a PDU (Protocol Data Unit) of type `GET` containing targeted OIDs to UDP port 161 (or 1161 for simulator).
2. The Agent processes the request, looks up variable values in its MIB, and returns a `GET-RESPONSE` PDU.
3. If an OID is unsupported, SNMP4J receives null/exception, stored gracefully as `"Not available for this device"`.

---

## 17. SNMP Trap Operation
1. An Agent encounters an exceptional event (e.g., link down, interface failure, high temperature).
2. The Agent proactively constructs an unacknowledged `TRAP` or `INFORM` PDU and sends it to the NMS on UDP port 1162.
3. `TrapListenerService` receives the packet via `CommandResponder`, parses variable bindings, and saves a `TrapLog` record in Oracle.

---

## 18. Auto-Discovery Process
1. User provides `Start IP` (e.g., `192.168.1.1`) and `End IP` (e.g., `192.168.1.10`), Community, and Port.
2. System converts IPs to numeric representation and iterates sequentially.
3. For each IP, an SNMP GET request for `sysName` (`1.3.6.1.2.1.1.5.0`) is issued with a 2-second timeout.
4. If a response is received, the IP is added to the Discovered Devices table with response latency.
5. Clicking "Add to Monitoring" saves the device into the Oracle `DEVICES` table.

---

## 19. Database Design

### Table: `DEVICES`
| Column Name | Data Type | Constraint | Description |
|---|---|---|---|
| `ID` | NUMBER / LONG | PRIMARY KEY | Unique Device Identifier |
| `DEVICE_NAME` | VARCHAR2(255) | NOT NULL | Friendly Device Name |
| `IP_ADDRESS` | VARCHAR2(255) | NOT NULL | Device IPv4 Address |
| `PORT` | NUMBER | NOT NULL | SNMP Port (Default 161/1161) |
| `COMMUNITY` | VARCHAR2(255) | NOT NULL | Community String (Default 'public') |
| `SNMP_VERSION` | VARCHAR2(255) | NOT NULL | SNMP Version (Default 'v2c') |
| `STATUS` | VARCHAR2(255) | - | 'ONLINE' / 'OFFLINE' / 'UNKNOWN' |
| `LAST_CHECKED` | TIMESTAMP | - | Timestamp of last poll |

### Table: `POLL_RESULT`
| Column Name | Data Type | Constraint | Description |
|---|---|---|---|
| `ID` | NUMBER / LONG | PRIMARY KEY | Unique Poll Record ID |
| `DEVICE_ID` | NUMBER / LONG | FOREIGN KEY | References DEVICES(ID) |
| `OID` | VARCHAR2(255) | NOT NULL | SNMP Object Identifier |
| `VALUE` | VARCHAR2(1000)| - | Retrieved SNMP variable value |
| `TIMESTAMP` | TIMESTAMP | NOT NULL | Time of collection |

### Table: `TRAP_LOG`
| Column Name | Data Type | Constraint | Description |
|---|---|---|---|
| `ID` | NUMBER / LONG | PRIMARY KEY | Unique Trap Record ID |
| `SOURCE_IP` | VARCHAR2(255) | NOT NULL | IP address of sending device |
| `TRAP_OID` | VARCHAR2(255) | - | Specific Trap OID |
| `MESSAGE` | VARCHAR2(2000)| - | Variable bindings string payload |
| `TIMESTAMP` | TIMESTAMP | NOT NULL | Arrival timestamp |

---

## 20. ER Diagram Description
- Entity **Device** has a **One-to-Many** relationship with **PollResult**. One device can have multiple historical poll records over time.
- Entity **TrapLog** exists independently as an audit log capturing incoming asynchronous SNMP alerts from any IP source.

---

## 21. Use Case Diagram Description
- **Actors**: Network Administrator / Student Evaluator.
- **Use Cases**:
  - Add / Delete Monitored Devices.
  - Trigger Manual SNMP Poll.
  - View Live Performance Graphs (CPU, Memory, Network Traffic).
  - Run IP Range Auto-Discovery.
  - View and Clear SNMP Trap Notifications.

---

## 22. Data Flow Diagram Description
- **Level 0 (Context DFD)**: User interacts with Web Application UI; Web Application sends SNMP GET / receives SNMP Traps from Network Nodes, and reads/writes to Oracle Database.
- **Level 1 DFD**:
  1. `Device Management Process`: Input device details → Validate → Store in Oracle `DEVICES`.
  2. `Polling Engine Process`: Scheduled Timer → Query `DEVICES` → Issue SNMP GET → Save into `POLL_RESULT` → Update `DEVICES.status`.
  3. `Trap Receiver Process`: Listen UDP 1162 → Parse PDU → Save to `TRAP_LOG`.
  4. `Discovery Engine Process`: Input Range → Loop IPs → Send SNMP GET → Render Discovered Table.

---

## 23. Sequence Diagram Description
1. User clicks **"Poll Now"** on UI.
2. `monitoring.js` sends `POST /api/devices/{id}/poll`.
3. `DeviceRestController` delegates to `PollingService`.
4. `PollingService` calls `SnmpService.getOids()`.
5. `SnmpService` sends SNMP GET PDU via `SNMP4J`.
6. Device responds with PDU variable bindings.
7. `PollingService` saves `PollResult` into Oracle DB via `PollResultRepository`.
8. Controller returns JSON success response to UI.
9. `monitoring.js` updates DOM and re-renders Chart.js graphs.

---

## 24. Implementation Details
The project is structured under `com.example.snmpmonitor`:
- Controllers separate HTML page forwarding (`DeviceController`, `DashboardController`) from JSON REST endpoints (`DeviceRestController`, `DataController`, `TrapController`), preventing duplicate mapping conflicts.
- `SnmpService` encapsulates transport mapping and PDU creation using SNMP4J.
- Static web assets are located in `src/main/resources/static/`.

---

## 25. Testing
- **Unit & Integration Testing**: Tested with `mvn clean compile` and Spring Boot context loaders.
- **Network Fault Testing**: Disconnecting host or entering invalid IP properly transitions status to `OFFLINE` without application crashes.
- **Port Conflict Protection**: Trap listener configured on port `1162` to avoid Windows privilege restrictions on standard port `162`.

---

## 26. Test Cases
| Test Case ID | Feature | Input | Expected Result | Pass/Fail |
|---|---|---|---|---|
| TC-01 | Add Valid Device | IP: 127.0.0.1, Port: 1161, Community: public | Device registered, initial poll triggered | PASS |
| TC-02 | Add Invalid Device (Empty IP) | IP: "", Port: 161 | Validation alert "IP address cannot be empty" | PASS |
| TC-03 | Manual Device Poll | Click "Poll Now" on active device | SNMP GET executed, PollResult stored | PASS |
| TC-04 | Unreachable Device Poll | IP: 192.168.254.254 | Device status set to OFFLINE, timeout handled | PASS |
| TC-05 | Auto-Discovery Range Scan | Start: 127.0.0.1, End: 127.0.0.1 | Discovers 127.0.0.1, displays SysName | PASS |
| TC-06 | Trap Reception | Send trap to UDP 1162 | Trap log displayed in `/traps.html` | PASS |

---

## 27. Screenshots Placeholders
- `[Screenshot Placeholder 1: Main Dashboard showing health cards and graphs]`
- `[Screenshot Placeholder 2: Device Management page with Add Device Form]`
- `[Screenshot Placeholder 3: Real-time Monitoring page showing system OIDs]`
- `[Screenshot Placeholder 4: Auto-Discovery page scanning IP range]`
- `[Screenshot Placeholder 5: Trap Viewer page listing received trap events]`

---

## 28. Advantages
1. **Lightweight & Fast**: Pure Spring Boot + Vanilla JS with no heavy web framework overhead.
2. **Robust Storage**: Enterprise-grade persistence using Oracle Database 21c XE.
3. **Graceful Fault Tolerance**: Timeouts and missing OIDs do not crash the application.
4. **Simulator Ready**: Easily monitors local SNMP simulators on port `1161`.

---

## 29. Limitations
1. SNMP v3 (USM user encryption) is not enabled; system focuses on SNMP v1/v2c.
2. Auto-discovery uses sequential single-threaded scanning for safety.

---

## 30. Future Enhancements
1. Email / SMS alerting via SMTP integration when device status turns OFFLINE.
2. Multi-threaded parallel subnet scanning for faster auto-discovery.
3. Exporting polling history to PDF / CSV report files.

---

## 31. Conclusion
The **SNMP-Based Network Monitoring and Auto-Discovery System** successfully fulfills all mini-project objectives. It offers a practical, complete implementation of computer networking concepts (SNMP protocol, PDU structures, UDP transport, database logging, auto-discovery) backed by modern software engineering standards.

---

## 32. Viva Questions and Answers

**Q1: What is SNMP and what layer does it operate on?**  
*A*: SNMP stands for Simple Network Management Protocol. It is an Application Layer protocol in the Internet Protocol Suite (TCP/IP) that operates over UDP ports 161 (GET/SET) and 162/1162 (TRAP).

**Q2: What is the difference between SNMP GET and SNMP TRAP?**  
*A*: SNMP GET is a polling mechanism initiated by the NMS manager to request data from an agent (pull-based). SNMP TRAP is an unsolicited alert sent by an agent to the NMS manager upon detecting an event or fault (push-based).

**Q3: What is an OID and MIB?**  
*A*: A MIB (Management Information Base) is a hierarchical database of managed objects. An OID (Object Identifier) is a unique dot-separated numerical string (e.g., `1.3.6.1.2.1.1.5.0` for System Name) that identifies a specific variable within the MIB tree.

**Q4: Why did we use UDP port 1162 for Trap Listener instead of port 162?**  
*A*: Ports under 1024 require elevated Administrator privileges on Windows 11 and are frequently blocked by local firewalls. Port 1162 allows non-privileged application execution during student demonstrations.

**Q5: How does the system handle devices that do not support CPU or Memory OIDs?**  
*A*: The system parses SNMP responses safely. If an OID returns an exception or null value, it records `"Not available for this device"` without throwing runtime exceptions or generating fake metrics.

**Q6: What is the role of Oracle Database 21c XE in this project?**  
*A*: Oracle Database provides persistent relational storage for registered devices (`DEVICES`), telemetry poll logs (`POLL_RESULT`), and asynchronous trap messages (`TRAP_LOG`) using Spring Data JPA and Hibernate.
