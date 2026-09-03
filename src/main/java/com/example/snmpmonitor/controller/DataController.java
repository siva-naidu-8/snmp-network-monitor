package com.example.snmpmonitor.controller;

import com.example.snmpmonitor.model.PollResult;
import com.example.snmpmonitor.repository.DeviceRepository;
import com.example.snmpmonitor.repository.PollResultRepository;
import com.example.snmpmonitor.repository.TrapLogRepository;
import com.example.snmpmonitor.service.DiscoveryService;
import com.example.snmpmonitor.service.PollingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class DataController {

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private PollResultRepository pollResultRepository;

    @Autowired
    private TrapLogRepository trapLogRepository;

    @Autowired
    private DiscoveryService discoveryService;

    @GetMapping("/polls")
    public List<PollResult> getAllPolls() {
        return pollResultRepository.findAll();
    }

    @GetMapping("/polls/{deviceId}")
    public List<PollResult> getPollsByDevice(@PathVariable Long deviceId) {
        return pollResultRepository.findByDeviceIdOrderByTimestampDesc(deviceId);
    }

    @GetMapping("/dashboard/stats")
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        long totalDevices = deviceRepository.count();
        long onlineDevices = deviceRepository.countByStatus("ONLINE");
        long offlineDevices = deviceRepository.countByStatus("OFFLINE");
        long totalPolls = pollResultRepository.count();
        long totalTraps = trapLogRepository.count();
        Object lastPollTime = pollResultRepository.findLatestPollTimestamp();

        stats.put("totalDevices", totalDevices);
        stats.put("onlineDevices", onlineDevices);
        stats.put("offlineDevices", offlineDevices);
        stats.put("totalPolls", totalPolls);
        stats.put("totalTraps", totalTraps);
        stats.put("lastPollTime", lastPollTime != null ? lastPollTime.toString() : "N/A");

        return stats;
    }

    @GetMapping("/dashboard/cpu/{deviceId}")
    public List<Map<String, Object>> getCpuData(@PathVariable Long deviceId) {
        List<PollResult> pollResults = pollResultRepository.findByDeviceIdAndOidOrderByTimestampAsc(deviceId, PollingService.OID_CPU_USAGE);
        List<Map<String, Object>> data = new ArrayList<>();
        for (PollResult pr : pollResults) {
            Map<String, Object> item = new HashMap<>();
            item.put("timestamp", pr.getTimestamp().toString());
            item.put("value", parseNumericValue(pr.getValue()));
            item.put("rawValue", pr.getValue());
            data.add(item);
        }
        return data;
    }

    @GetMapping("/dashboard/memory/{deviceId}")
    public List<Map<String, Object>> getMemoryData(@PathVariable Long deviceId) {
        List<PollResult> pollResults = pollResultRepository.findByDeviceIdAndOidOrderByTimestampAsc(deviceId, PollingService.OID_MEMORY_USAGE);
        List<Map<String, Object>> data = new ArrayList<>();
        for (PollResult pr : pollResults) {
            Map<String, Object> item = new HashMap<>();
            item.put("timestamp", pr.getTimestamp().toString());
            item.put("value", parseNumericValue(pr.getValue()));
            item.put("rawValue", pr.getValue());
            data.add(item);
        }
        return data;
    }

    @GetMapping("/dashboard/traffic/{deviceId}")
    public Map<String, List<Map<String, Object>>> getTrafficData(@PathVariable Long deviceId) {
        List<PollResult> inOctets = pollResultRepository.findByDeviceIdAndOidOrderByTimestampAsc(deviceId, PollingService.OID_IF_IN_OCTETS);
        List<PollResult> outOctets = pollResultRepository.findByDeviceIdAndOidOrderByTimestampAsc(deviceId, PollingService.OID_IF_OUT_OCTETS);

        List<Map<String, Object>> inList = new ArrayList<>();
        for (PollResult pr : inOctets) {
            Map<String, Object> item = new HashMap<>();
            item.put("timestamp", pr.getTimestamp().toString());
            item.put("value", parseNumericValue(pr.getValue()));
            inList.add(item);
        }

        List<Map<String, Object>> outList = new ArrayList<>();
        for (PollResult pr : outOctets) {
            Map<String, Object> item = new HashMap<>();
            item.put("timestamp", pr.getTimestamp().toString());
            item.put("value", parseNumericValue(pr.getValue()));
            outList.add(item);
        }

        Map<String, List<Map<String, Object>>> result = new HashMap<>();
        result.put("incoming", inList);
        result.put("outgoing", outList);
        return result;
    }

    @PostMapping("/discovery")
    public ResponseEntity<?> runDiscovery(@RequestBody Map<String, String> payload) {
        String startIp = payload.getOrDefault("startIp", "127.0.0.1");
        String endIp = payload.getOrDefault("endIp", "127.0.0.1");
        String community = payload.getOrDefault("community", "public");
        int port = 161;
        try {
            port = Integer.parseInt(payload.getOrDefault("port", "161"));
        } catch (NumberFormatException ignored) {}

        List<DiscoveryService.DiscoveredDevice> discovered = discoveryService.discoverRange(startIp, endIp, community, port);
        return ResponseEntity.ok(discovered);
    }

    @Autowired
    private com.example.snmpmonitor.service.SnmpService snmpService;

    @PostMapping("/snmpwalk")
    public ResponseEntity<?> runSnmpWalk(@RequestBody Map<String, String> payload) {
        String ipAddress = payload.getOrDefault("ipAddress", "127.0.0.1");
        int port = 161;
        try {
            port = Integer.parseInt(payload.getOrDefault("port", "161"));
        } catch (NumberFormatException ignored) {}
        String community = payload.getOrDefault("community", "public");
        String rootOid = payload.getOrDefault("rootOid", "1.3.6.1.2.1.1");

        List<Map<String, String>> results = snmpService.walkSubtree(ipAddress, port, community, rootOid);
        return ResponseEntity.ok(results);
    }

    private Double parseNumericValue(String value) {
        if (value == null || value.contains("Not available") || value.trim().isEmpty()) {
            return null;
        }
        try {
            // Strip any non-numeric unit string if present
            String cleaned = value.replaceAll("[^0-9.]", "");
            return Double.parseDouble(cleaned);
        } catch (Exception e) {
            return null;
        }
    }
}
