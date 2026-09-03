package com.example.snmpmonitor.controller;

import com.example.snmpmonitor.model.AlertLog;
import com.example.snmpmonitor.model.AlertRule;
import com.example.snmpmonitor.repository.AlertLogRepository;
import com.example.snmpmonitor.repository.AlertRuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    @Autowired
    private AlertRuleRepository alertRuleRepository;

    @Autowired
    private AlertLogRepository alertLogRepository;

    // Rules
    @GetMapping("/rules")
    public List<AlertRule> getRules() {
        List<AlertRule> rules = alertRuleRepository.findAll();
        // Seed default rules if empty
        if (rules.isEmpty()) {
            AlertRule cpuRule = new AlertRule("High CPU Usage", "CPU", "GREATER_THAN", 85.0, "WARNING");
            AlertRule memRule = new AlertRule("High Memory Usage", "MEMORY", "GREATER_THAN", 90.0, "CRITICAL");
            AlertRule statusRule = new AlertRule("Device Down Alert", "STATUS", "EQUALS", 0.0, "CRITICAL");
            alertRuleRepository.save(cpuRule);
            alertRuleRepository.save(memRule);
            alertRuleRepository.save(statusRule);
            rules = alertRuleRepository.findAll();
        }
        return rules;
    }

    @PostMapping("/rules")
    public ResponseEntity<?> saveRule(@RequestBody AlertRule rule) {
        if (rule.getRuleName() == null || rule.getRuleName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Rule name is required");
        }
        AlertRule saved = alertRuleRepository.save(rule);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/rules/{id}")
    public ResponseEntity<?> deleteRule(@PathVariable long id) {
        alertRuleRepository.deleteById(id);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Rule deleted successfully");
        return ResponseEntity.ok(res);
    }

    // Triggered Logs
    @GetMapping("/logs")
    public List<AlertLog> getAlertLogs() {
        return alertLogRepository.findAllByOrderByTimestampDesc();
    }

    @GetMapping("/unread-count")
    public Map<String, Object> getUnreadCount() {
        Map<String, Object> res = new HashMap<>();
        res.put("unread", alertLogRepository.countByAcknowledgedFalse());
        return res;
    }

    @PostMapping("/logs/{id}/acknowledge")
    public ResponseEntity<?> acknowledgeAlert(@PathVariable long id) {
        return alertLogRepository.findById(id).map(log -> {
            log.setAcknowledged(true);
            alertLogRepository.save(log);
            Map<String, String> res = new HashMap<>();
            res.put("message", "Alert acknowledged");
            return ResponseEntity.ok(res);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/logs/clear")
    public ResponseEntity<?> clearAlertLogs() {
        alertLogRepository.deleteAll();
        Map<String, String> res = new HashMap<>();
        res.put("message", "All alert logs cleared");
        return ResponseEntity.ok(res);
    }
}
