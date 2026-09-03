package com.example.snmpmonitor.service;

import org.snmp4j.*;
import org.snmp4j.event.ResponseEvent;
import org.snmp4j.mp.SnmpConstants;
import org.snmp4j.smi.*;
import org.snmp4j.transport.DefaultUdpTransportMapping;
import org.snmp4j.util.DefaultPDUFactory;
import org.snmp4j.util.TreeEvent;
import org.snmp4j.util.TreeUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;

@Service
public class SnmpService {

    @Value("${snmp.timeout:2000}")
    private int timeout;

    @Value("${snmp.retries:1}")
    private int retries;

    public Map<String, String> getOids(String ipAddress, int port, String community, List<String> oids) {
        Map<String, String> results = new LinkedHashMap<>();
        TransportMapping<?> transport = null;
        Snmp snmp = null;

        try {
            transport = new DefaultUdpTransportMapping();
            snmp = new Snmp(transport);
            transport.listen();

            Address targetAddress = GenericAddress.parse("udp:" + ipAddress + "/" + port);
            CommunityTarget<Address> target = new CommunityTarget<>();
            target.setCommunity(new OctetString(community != null ? community : "public"));
            target.setAddress(targetAddress);
            target.setRetries(retries);
            target.setTimeout(timeout);
            target.setVersion(SnmpConstants.version2c);

            PDU pdu = new PDU();
            for (String oid : oids) {
                pdu.add(new VariableBinding(new OID(oid)));
            }
            pdu.setType(PDU.GET);

            ResponseEvent event = snmp.send(pdu, target);
            if (event != null && event.getResponse() != null) {
                PDU responsePdu = event.getResponse();
                if (responsePdu.getErrorStatus() == PDU.noError) {
                    for (int i = 0; i < responsePdu.size(); i++) {
                        VariableBinding vb = responsePdu.get(i);
                        String oidStr = vb.getOid().toString();
                        Variable val = vb.getVariable();
                        if (val != null && !val.isException()) {
                            results.put(oidStr, val.toString());
                        } else {
                            results.put(oidStr, "Not available for this device");
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("SNMP GET Error for IP " + ipAddress + ":" + port + " - " + e.getMessage());
        } finally {
            if (snmp != null) {
                try {
                    snmp.close();
                } catch (IOException ignored) {}
            }
            if (transport != null) {
                try {
                    transport.close();
                } catch (IOException ignored) {}
            }
        }

        return results;
    }

    public String getSingleOid(String ipAddress, int port, String community, String oid) {
        Map<String, String> res = getOids(ipAddress, port, community, Collections.singletonList(oid));
        if (res.containsKey(oid)) {
            String val = res.get(oid);
            if (!"Not available for this device".equals(val)) {
                return val;
            }
        }
        return null;
    }

    public List<Map<String, String>> walkSubtree(String ipAddress, int port, String community, String rootOidStr) {
        List<Map<String, String>> results = new ArrayList<>();
        TransportMapping<?> transport = null;
        Snmp snmp = null;

        try {
            transport = new DefaultUdpTransportMapping();
            snmp = new Snmp(transport);
            transport.listen();

            Address targetAddress = GenericAddress.parse("udp:" + ipAddress + "/" + port);
            CommunityTarget<Address> target = new CommunityTarget<>();
            target.setCommunity(new OctetString(community != null ? community : "public"));
            target.setAddress(targetAddress);
            target.setRetries(retries);
            target.setTimeout(timeout);
            target.setVersion(SnmpConstants.version2c);

            TreeUtils treeUtils = new TreeUtils(snmp, new DefaultPDUFactory());
            OID rootOid = new OID(rootOidStr.startsWith(".") ? rootOidStr.substring(1) : rootOidStr);
            List<TreeEvent> events = treeUtils.getSubtree(target, rootOid);

            if (events != null) {
                for (TreeEvent event : events) {
                    if (event == null || event.isError()) {
                        continue;
                    }
                    VariableBinding[] vbs = event.getVariableBindings();
                    if (vbs != null) {
                        for (VariableBinding vb : vbs) {
                            if (vb != null && vb.getVariable() != null && !vb.getVariable().isException()) {
                                Map<String, String> item = new LinkedHashMap<>();
                                item.put("oid", vb.getOid().toString());
                                item.put("syntax", vb.getVariable().getSyntaxString());
                                item.put("value", vb.getVariable().toString());
                                results.add(item);
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("SNMP Walk Error for IP " + ipAddress + ":" + port + " - " + e.getMessage());
        } finally {
            if (snmp != null) {
                try { snmp.close(); } catch (IOException ignored) {}
            }
            if (transport != null) {
                try { transport.close(); } catch (IOException ignored) {}
            }
        }

        return results;
    }
}
