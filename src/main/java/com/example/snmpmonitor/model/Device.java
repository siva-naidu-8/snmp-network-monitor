package com.example.snmpmonitor.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "DEVICES")
public class Device {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_name", nullable = false)
    private String deviceName;

    @Column(name = "ip_address", nullable = false)
    private String ipAddress;

    @Column(name = "port", nullable = false)
    private Integer port = 161;

    @Column(name = "community", nullable = false)
    private String community = "public";

    @Column(name = "snmp_version", nullable = false)
    private String snmpVersion = "v2c";

    @Column(name = "status")
    private String status = "UNKNOWN";

    @Column(name = "last_checked")
    private LocalDateTime lastChecked;

    public Device() {}

    public Device(String deviceName, String ipAddress, Integer port, String community, String snmpVersion) {
        this.deviceName = deviceName;
        this.ipAddress = ipAddress;
        this.port = port != null ? port : 161;
        this.community = community != null ? community : "public";
        this.snmpVersion = snmpVersion != null ? snmpVersion : "v2c";
        this.status = "UNKNOWN";
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDeviceName() {
        return deviceName;
    }

    public void setDeviceName(String deviceName) {
        this.deviceName = deviceName;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public void setIpAddress(String ipAddress) {
        this.ipAddress = ipAddress;
    }

    public Integer getPort() {
        return port;
    }

    public void setPort(Integer port) {
        this.port = port;
    }

    public String getCommunity() {
        return community;
    }

    public void setCommunity(String community) {
        this.community = community;
    }

    public String getSnmpVersion() {
        return snmpVersion;
    }

    public void setSnmpVersion(String snmpVersion) {
        this.snmpVersion = snmpVersion;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getLastChecked() {
        return lastChecked;
    }

    public void setLastChecked(LocalDateTime lastChecked) {
        this.lastChecked = lastChecked;
    }
}
