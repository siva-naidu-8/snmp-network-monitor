package com.example.snmpmonitor.controller;

import com.example.snmpmonitor.model.Device;
import com.example.snmpmonitor.repository.DeviceRepository;
import com.example.snmpmonitor.service.PollingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/devices")
public class DeviceRestController {

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private PollingService pollingService;

    @GetMapping
    public List<Device> getAllDevices() {
        return deviceRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> addOrUpdateDevice(@RequestBody Device device) {
        Map<String, String> response = new HashMap<>();
        if (device.getIpAddress() == null || device.getIpAddress().trim().isEmpty()) {
            response.put("error", "IP address cannot be empty.");
            return ResponseEntity.badRequest().body(response);
        }
        if (device.getDeviceName() == null || device.getDeviceName().trim().isEmpty()) {
            response.put("error", "Device name cannot be empty.");
            return ResponseEntity.badRequest().body(response);
        }
        if (device.getPort() == null || device.getPort() <= 0) {
            response.put("error", "Port must be a positive number.");
            return ResponseEntity.badRequest().body(response);
        }
        if (device.getCommunity() == null || device.getCommunity().trim().isEmpty()) {
            response.put("error", "Community cannot be empty.");
            return ResponseEntity.badRequest().body(response);
        }

        if (device.getId() == null) {
            device.setStatus("UNKNOWN");
        }

        Device saved = deviceRepository.save(device);
        // Immediately perform initial poll asynchronously/in-line for quick status feedback
        try {
            pollingService.pollSingleDevice(saved.getId());
        } catch (Exception e) {
            System.err.println("Initial poll error: " + e.getMessage());
        }

        return ResponseEntity.ok(deviceRepository.findById(saved.getId()).orElse(saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDevice(@PathVariable Long id) {
        if (deviceRepository.existsById(id)) {
            deviceRepository.deleteById(id);
            Map<String, String> res = new HashMap<>();
            res.put("message", "Device deleted successfully.");
            return ResponseEntity.ok(res);
        } else {
            Map<String, String> res = new HashMap<>();
            res.put("error", "Device not found.");
            return ResponseEntity.status(404).body(res);
        }
    }

    @PostMapping("/{id}/poll")
    public ResponseEntity<?> pollDeviceNow(@PathVariable Long id) {
        boolean success = pollingService.pollSingleDevice(id);
        Map<String, Object> res = new HashMap<>();
        if (success) {
            Device updated = deviceRepository.findById(id).orElse(null);
            res.put("success", true);
            res.put("message", "Device polled successfully.");
            res.put("device", updated);
            return ResponseEntity.ok(res);
        } else {
            res.put("success", false);
            res.put("message", "Device unreachable or not found. Check IP, SNMP community, port and SNMP agent.");
            return ResponseEntity.badRequest().body(res);
        }
    }
}
