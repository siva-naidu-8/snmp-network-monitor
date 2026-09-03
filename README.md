# 🌐 Enterprise SNMP Network Monitoring & Auto-Discovery System

[![Live Demo](https://img.shields.io/badge/Live_Demo-Render-brightgreen?style=for-the-badge&logo=render)](https://snmp-network-monitor.onrender.com)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.3-6DB33F?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk)](https://www.oracle.com/java/)
[![SNMP4J](https://img.shields.io/badge/SNMP4J-3.7.7-blue?style=for-the-badge)](https://www.snmp4j.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)

A full-stack, enterprise-grade network management system built with **Spring Boot 3**, **SNMP4J**, and a modern **Web 3.0 Glassmorphism UI**. Designed for real-time monitoring of network node health, CPU/Memory utilization, interface traffic, SNMP MIB tree inspection, threshold alerting, and subnet discovery.

> 🚀 **Live Demo Application**: [https://snmp-network-monitor.onrender.com](https://snmp-network-monitor.onrender.com)

---

## 🌟 Key Features

* 🗺️ **Interactive Canvas Network Topology**: Visual node graph displaying network devices around a core gateway router with animated packet routing, health rings, and instant drawer controls.
* 📊 **Real-Time Performance Dashboards**: Interactive charts powered by Chart.js displaying CPU utilization %, Memory usage %, and network interface octet throughput.
* 🔍 **SNMP MIB Subtree Walk Tool**: Deep MIB browser utilizing SNMP4J `TreeUtils` with one-click presets for System, Interfaces, and Host Resources MIBs.
* ⚠️ **Automated Threshold Alert Center**: Real-time evaluation of metric thresholds (CPU, Memory, Offline Status) with unread notification badges and persistent alert logs.
* 🌐 **Subnet Auto-Discovery**: Multithreaded scanning of IP ranges (e.g. `192.168.1.1` to `192.168.1.50`) to auto-detect active SNMP agents.
* 🔔 **Asynchronous Trap Listener**: Embedded UDP listener (`Port 1162`) capturing emergency SNMP trap notifications pushed by network nodes.
* 📥 **CSV Data Exports**: One-click CSV reporting across all monitored device inventories, poll logs, walk results, and alert histories.
* 🎨 **Modern Web 3.0 UI**: Dark glassmorphism interface, responsive sidebar navigation, toast notification feedback, and skeleton loading indicators.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Backend Framework** | Java 17, Spring Boot 3, Spring Data JPA |
| **SNMP Engine** | SNMP4J Core & Utilities (`TreeUtils`, `CommandResponder`) |
| **Frontend UI** | HTML5, Vanilla CSS3 (Glassmorphism & Micro-animations), JavaScript (ES6+) |
| **Visualization** | Chart.js 4.4, HTML5 Canvas API |
| **Database** | H2 In-Memory DB (Cloud / Test) & Oracle 21c XE (Production) |
| **Build & Container** | Apache Maven (`mvnw`), Docker (Multi-stage build) |

---

## 📐 System Architecture

```text
               +-------------------------------------------+
               |     Modern Web UI (Glassmorphism JS)      |
               |  Dashboard | Topology | Walk | Alerts     |
               +--------------------+----------------------+
                                    | REST APIs (JSON)
                                    v
               +--------------------+----------------------+
               |    Spring Boot REST & Service Layer       |
               |   PollingService  |  SnmpService (SNMP4J) |
               +---------+------------------+--------------+
                         |                  |
             SNMP GET / GETNEXT         UDP Traps (Port 1162)
                         |                  |
                         v                  v
               +---------+------------------+--------------+
               |      Network Nodes / Routers / Switches   |
               +-------------------------------------------+
```

---

## 🚀 Quick Start Guide

### Prerequisites
* JDK 17+ installed
* Git

### Option 1: Run Locally with Maven Wrapper

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/siva-naidu-8/snmp-network-monitor.git
   cd snmp-network-monitor
   ```

2. **Start the Application**:
   ```bash
   # On Windows PowerShell:
   .\mvnw.cmd spring-boot:run

   # On Linux / macOS:
   ./mvnw spring-boot:run
   ```

3. **Access the Dashboard**:
   Open browser at: `http://localhost:8080`

---

### Option 2: Run via Docker

```bash
# Build the Docker image
docker build -t snmp-network-monitor .

# Run the container
docker run -p 8080:8080 -p 1162:1162/udp snmp-network-monitor
```

---

## 📡 REST API Summary

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/devices` | `GET / POST` | Fetch all registered devices or register a new SNMP node. |
| `/api/devices/{id}/poll` | `POST` | Trigger an immediate manual SNMP poll for a target device. |
| `/api/snmpwalk` | `POST` | Execute an SNMP MIB subtree walk starting from a root OID. |
| `/api/alerts/rules` | `GET / POST` | Retrieve or create active metric threshold alert rules. |
| `/api/alerts/logs` | `GET` | Retrieve recorded alert logs and unread counts. |
| `/api/discovery` | `POST` | Initiate an IP range subnet scan for active SNMP agents. |
| `/api/traps` | `GET / DELETE` | View or clear captured asynchronous SNMP trap messages. |

---

## 📖 Documentation & Guides

* 📘 [Detailed Viva & Architecture Guide](SIMPLE_PROJECT_GUIDE.md)
* 📄 [Comprehensive Technical Specification](DOCUMENTATION.md)
* 🌐 [Deployment Guide](deployment_guide.md)

---

## 📝 License
This project is open source and available under the [MIT License](LICENSE).
