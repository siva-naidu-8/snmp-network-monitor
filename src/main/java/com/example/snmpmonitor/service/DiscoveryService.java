package com.example.snmpmonitor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class DiscoveryService {

    @Autowired
    private SnmpService snmpService;

    public static class DiscoveredDevice {
        private String ipAddress;
        private String systemName;
        private String status;
        private long responseTimeMs;

        public DiscoveredDevice(String ipAddress, String systemName, String status, long responseTimeMs) {
            this.ipAddress = ipAddress;
            this.systemName = systemName;
            this.status = status;
            this.responseTimeMs = responseTimeMs;
        }

        public String getIpAddress() { return ipAddress; }
        public String getSystemName() { return systemName; }
        public String getStatus() { return status; }
        public long getResponseTimeMs() { return responseTimeMs; }
    }

    public List<DiscoveredDevice> discoverRange(String startIp, String endIp, String community, int port) {
        List<DiscoveredDevice> result = new ArrayList<>();
        List<String> ipList = generateIpRange(startIp, endIp);

        for (String ip : ipList) {
            long startTime = System.currentTimeMillis();
            String sysName = snmpService.getSingleOid(ip, port, community, PollingService.OID_SYS_NAME);
            long duration = System.currentTimeMillis() - startTime;

            if (sysName != null && !"Not available for this device".equals(sysName)) {
                result.add(new DiscoveredDevice(ip, sysName, "ONLINE", duration));
            } else {
                // Try SysDescr in case sysName is empty
                String sysDescr = snmpService.getSingleOid(ip, port, community, PollingService.OID_SYS_DESCR);
                if (sysDescr != null && !"Not available for this device".equals(sysDescr)) {
                    result.add(new DiscoveredDevice(ip, "SNMP Device (" + ip + ")", "ONLINE", duration));
                }
            }
        }
        return result;
    }

    private List<String> generateIpRange(String startIp, String endIp) {
        List<String> ips = new ArrayList<>();
        try {
            long start = ipToLong(startIp);
            long end = ipToLong(endIp);

            // Limit scan to at most 256 IPs for safe mini-project execution
            if (end - start > 255) {
                end = start + 255;
            }

            for (long i = start; i <= end; i++) {
                ips.add(longToIp(i));
            }
        } catch (Exception e) {
            ips.add(startIp);
        }
        return ips;
    }

    private long ipToLong(String ipAddress) {
        String[] atoms = ipAddress.split("\\.");
        long result = 0;
        for (int i = 0; i < 4; i++) {
            result |= (Long.parseLong(atoms[i]) << (24 - (8 * i)));
        }
        return result & 0xFFFFFFFFL;
    }

    private String longToIp(long ip) {
        return ((ip >> 24) & 0xFF) + "." +
                ((ip >> 16) & 0xFF) + "." +
                ((ip >> 8) & 0xFF) + "." +
                (ip & 0xFF);
    }
}
