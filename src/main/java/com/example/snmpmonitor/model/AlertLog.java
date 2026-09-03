package com.example.snmpmonitor.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ALERT_LOGS")
public class AlertLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_id")
    private Long deviceId;

    @Column(name = "device_name")
    private String deviceName;

    @Column(name = "rule_name")
    private String ruleName;

    @Column(name = "metric")
    private String metric;

    @Column(name = "triggered_value")
    private String value;

    @Column(name = "message", length = 1000)
    private String message;

    @Column(name = "severity")
    private String severity; // WARNING, CRITICAL

    @Column(name = "acknowledged")
    private Boolean acknowledged = false;

    @Column(name = "timestamp", nullable = false)
    private LocalDateTime timestamp;

    public AlertLog() {}

    public AlertLog(Long deviceId, String deviceName, String ruleName, String metric, String value, String message, String severity, LocalDateTime timestamp) {
        this.deviceId = deviceId;
        this.deviceName = deviceName;
        this.ruleName = ruleName;
        this.metric = metric;
        this.value = value;
        this.message = message;
        this.severity = severity;
        this.acknowledged = false;
        this.timestamp = timestamp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDeviceId() { return deviceId; }
    public void setDeviceId(Long deviceId) { this.deviceId = deviceId; }

    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }

    public String getRuleName() { return ruleName; }
    public void setRuleName(String ruleName) { this.ruleName = ruleName; }

    public String getMetric() { return metric; }
    public void setMetric(String metric) { this.metric = metric; }

    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public Boolean getAcknowledged() { return acknowledged; }
    public void setAcknowledged(Boolean acknowledged) { this.acknowledged = acknowledged; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
