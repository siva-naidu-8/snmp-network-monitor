package com.example.snmpmonitor.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ALERT_RULES")
public class AlertRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "rule_name", nullable = false)
    private String ruleName;

    @Column(name = "metric", nullable = false) // CPU, MEMORY, STATUS
    private String metric;

    @Column(name = "operator", nullable = false) // GREATER_THAN, LESS_THAN, EQUALS
    private String operator;

    @Column(name = "threshold", nullable = false)
    private Double threshold;

    @Column(name = "severity", nullable = false) // WARNING, CRITICAL
    private String severity = "WARNING";

    @Column(name = "enabled", nullable = false)
    private Boolean enabled = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public AlertRule() {}

    public AlertRule(String ruleName, String metric, String operator, Double threshold, String severity) {
        this.ruleName = ruleName;
        this.metric = metric;
        this.operator = operator;
        this.threshold = threshold;
        this.severity = severity != null ? severity : "WARNING";
        this.enabled = true;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRuleName() { return ruleName; }
    public void setRuleName(String ruleName) { this.ruleName = ruleName; }

    public String getMetric() { return metric; }
    public void setMetric(String metric) { this.metric = metric; }

    public String getOperator() { return operator; }
    public void setOperator(String operator) { this.operator = operator; }

    public Double getThreshold() { return threshold; }
    public void setThreshold(Double threshold) { this.threshold = threshold; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
