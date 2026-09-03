package com.example.snmpmonitor.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class DeviceController {

    @GetMapping("/devices")
    public String devicesPage() {
        return "forward:/devices.html";
    }
}
