# SNMP Network Monitoring & Auto-Discovery System

A full-stack, web-based network management tool built with **Spring Boot (Java)** and **Vanilla JS + HTML5 + CSS3 + Chart.js**. This application uses **SNMP (Simple Network Management Protocol)** to discover network devices, monitor real-time health metrics, log traps, and visualize network statistics.

---

## 🌟 Key Features

- **Automated Network Polling**: Periodically fetches OID metrics (System Name, Uptime, Location, Traffic Octets) using **SNMP4J**.
- **Real-Time Visual Dashboard**: Displays live device health, CPU/Memory trends, and traffic charts using **Chart.js**.
- **IP Range Auto-Discovery**: Scans subnet ranges (e.g., `192.168.1.1` to `192.168.1.10`) to auto-detect SNMP-enabled active network nodes.
- **Asynchronous Trap Alert Listener**: Listens on UDP port `1162` for incoming emergency alert traps pushed by network agents.
- **Device Management**: Add, update, test, and manage monitored IP addresses and community strings.
- **Database Storage**: Supports **H2 (In-Memory)** for quick testing and **Oracle 21c XE** for production storage.

---

## 🛠️ Tech Stack

- **Backend**: Java 17, Spring Boot, Spring Data JPA, SNMP4J
- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Chart.js
- **Database**: H2 Database / Oracle 21c XE
- **Build Tool**: Apache Maven (`mvnw`)

---

## 🚀 Quick Start Guide

### Prerequisites
- JDK 17 or higher
- Maven (or use embedded `./mvnw`)

### Running the Application

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY-NAME.git
   cd "CN MINI PROJECT"
   ```

2. **Run with H2 Database (Recommended for quick testing)**:
   ```bash
   ./mvnw spring-boot:run '-Dspring-boot.run.profiles=h2'
   ```

3. **Access the Application**:
   Open your browser and navigate to:
   [http://localhost:8080](http://localhost:8080)

---

## 📁 Detailed Documentation & Viva Guide

For complete technical architecture, data flow diagrams, file maps, and viva Q&A:
- See [SIMPLE_PROJECT_GUIDE.md](SIMPLE_PROJECT_GUIDE.md)
- See [DOCUMENTATION.md](DOCUMENTATION.md)
