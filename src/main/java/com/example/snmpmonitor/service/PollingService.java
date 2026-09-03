package com.example.snmpmonitor.service;

import com.example.snmpmonitor.model.AlertLog;
import com.example.snmpmonitor.model.AlertRule;
import com.example.snmpmonitor.model.Device;
import com.example.snmpmonitor.model.PollResult;
import com.example.snmpmonitor.repository.AlertLogRepository;
import com.example.snmpmonitor.repository.AlertRuleRepository;
import com.example.snmpmonitor.repository.DeviceRepository;
import com.example.snmpmonitor.repository.PollResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Service
public class PollingService {

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private PollResultRepository pollResultRepository;

    @Autowired
    private AlertRuleRepository alertRuleRepository;

    @Autowired
    private AlertLogRepository alertLogRepository;

    @Autowired
    private SnmpService snmpService;

    // Standard OIDs
    public static final String OID_SYS_NAME = "1.3.6.1.2.1.1.5.0";
    public static final String OID_SYS_DESCR = "1.3.6.1.2.1.1.1.0";
    public static final String OID_SYS_UPTIME = "1.3.6.1.2.1.1.3.0";
    public static final String OID_SYS_LOCATION = "1.3.6.1.2.1.1.6.0";
    public static final String OID_IF_IN_OCTETS = "1.3.6.1.2.1.2.2.1.10.1";
    public static final String OID_IF_OUT_OCTETS = "1.3.6.1.2.1.2.2.1.16.1";
    public static final String OID_CPU_USAGE = "1.3.6.1.2.1.25.3.3.1.2.1";
    public static final String OID_MEMORY_USAGE = "1.3.6.1.2.1.25.2.3.1.6.1";

    private final List<String> defaultOids = Arrays.asList(
            OID_SYS_NAME,
            OID_SYS_DESCR,
            OID_SYS_UPTIME,
            OID_SYS_LOCATION,
            OID_IF_IN_OCTETS,
            OID_IF_OUT_OCTETS,
            OID_CPU_USAGE,
            OID_MEMORY_USAGE
    );

    @Scheduled(fixedRateString = "${snmp.poll.interval:30000}")
    public void pollAllDevicesScheduled() {
        List<Device> devices = deviceRepository.findAll();
        for (Device device : devices) {
            pollDevice(device);
        }
    }

    public boolean pollSingleDevice(Long deviceId) {
        return deviceRepository.findById(deviceId).map(device -> {
            pollDevice(device);
            return true;
        }).orElse(false);
    }

    private void pollDevice(Device device) {
        LocalDateTime now = LocalDateTime.now();
        Map<String, String> results = snmpService.getOids(
                device.getIpAddress(),
                device.getPort(),
                device.getCommunity(),
                defaultOids
        );

        Double cpuVal = null;
        Double memVal = null;

        if (!results.isEmpty()) {
            boolean reachable = false;
            for (Map.Entry<String, String> entry : results.entrySet()) {
                String val = entry.getValue();
                if (!"Not available for this device".equals(val)) {
                    reachable = true;
                }
                PollResult pr = new PollResult(device, entry.getKey(), val, now);
                pollResultRepository.save(pr);

                if (OID_CPU_USAGE.equals(entry.getKey())) {
                    cpuVal = parseNumeric(val);
                } else if (OID_MEMORY_USAGE.equals(entry.getKey())) {
                    memVal = parseNumeric(val);
                }
            }

            String previousStatus = device.getStatus();
            if (reachable) {
                device.setStatus("ONLINE");
            } else {
                device.setStatus("OFFLINE");
            }

            // Check alerts
            evaluateAlerts(device, cpuVal, memVal, previousStatus);

        } else {
            String previousStatus = device.getStatus();
            device.setStatus("OFFLINE");
            evaluateAlerts(device, null, null, previousStatus);
        }

        device.setLastChecked(now);
        deviceRepository.save(device);
    }

    private void evaluateAlerts(Device device, Double cpuVal, Double memVal, String previousStatus) {
        List<AlertRule> activeRules = alertRuleRepository.findByEnabledTrue();
        LocalDateTime now = LocalDateTime.now();

        for (AlertRule rule : activeRules) {
            boolean triggered = false;
            String triggeredValue = "";
            String message = "";

            if ("CPU".equalsIgnoreCase(rule.getMetric()) && cpuVal != null) {
                triggered = checkCondition(cpuVal, rule.getOperator(), rule.getThreshold());
                triggeredValue = cpuVal + "%";
                message = "Device " + device.getDeviceName() + " (" + device.getIpAddress() + ") CPU usage is " + triggeredValue + " (Threshold: " + rule.getThreshold() + "%)";
            } else if ("MEMORY".equalsIgnoreCase(rule.getMetric()) && memVal != null) {
                triggered = checkCondition(memVal, rule.getOperator(), rule.getThreshold());
                triggeredValue = memVal + "%";
                message = "Device " + device.getDeviceName() + " (" + device.getIpAddress() + ") Memory usage is " + triggeredValue + " (Threshold: " + rule.getThreshold() + "%)";
            } else if ("STATUS".equalsIgnoreCase(rule.getMetric())) {
                if ("OFFLINE".equalsIgnoreCase(device.getStatus())) {
                    triggered = true;
                    triggeredValue = "OFFLINE";
                    message = "Device " + device.getDeviceName() + " (" + device.getIpAddress() + ") went OFFLINE!";
                }
            }

            if (triggered) {
                AlertLog log = new AlertLog(
                        device.getId(),
                        device.getDeviceName(),
                        rule.getRuleName(),
                        rule.getMetric(),
                        triggeredValue,
                        message,
                        rule.getSeverity(),
                        now
                );
                alertLogRepository.save(log);
            }
        }
    }

    private boolean checkCondition(Double val, String operator, Double threshold) {
        if (val == null || threshold == null) return false;
        switch (operator.toUpperCase()) {
            case "GREATER_THAN": return val > threshold;
            case "LESS_THAN": return val < threshold;
            case "EQUALS": return Math.abs(val - threshold) < 0.01;
            default: return val > threshold;
        }
    }

    private Double parseNumeric(String val) {
        if (val == null || val.contains("Not available")) return null;
        try {
            String cleaned = val.replaceAll("[^0-9.]", "");
            return Double.parseDouble(cleaned);
        } catch (Exception e) {
            return null;
        }
    }
}
