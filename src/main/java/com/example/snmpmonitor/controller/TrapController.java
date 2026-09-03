package com.example.snmpmonitor.controller;

import com.example.snmpmonitor.model.TrapLog;
import com.example.snmpmonitor.repository.TrapLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/traps")
public class TrapController {

    @Autowired
    private TrapLogRepository trapLogRepository;

    @GetMapping
    public List<TrapLog> getAllTraps() {
        return trapLogRepository.findAllByOrderByTimestampDesc();
    }

    @DeleteMapping
    public ResponseEntity<?> clearAllTraps() {
        trapLogRepository.deleteAll();
        Map<String, String> res = new HashMap<>();
        res.put("message", "All trap logs cleared successfully.");
        return ResponseEntity.ok(res);
    }
}
