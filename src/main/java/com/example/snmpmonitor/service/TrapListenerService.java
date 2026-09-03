package com.example.snmpmonitor.service;

import com.example.snmpmonitor.model.TrapLog;
import com.example.snmpmonitor.repository.TrapLogRepository;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.snmp4j.*;
import org.snmp4j.mp.MPv1;
import org.snmp4j.mp.MPv2c;
import org.snmp4j.security.SecurityProtocols;
import org.snmp4j.smi.*;
import org.snmp4j.transport.DefaultUdpTransportMapping;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDateTime;

@Service
public class TrapListenerService implements CommandResponder {

    @Value("${snmp.trap.port:1162}")
    private int trapPort;

    @Autowired
    private TrapLogRepository trapLogRepository;

    private Snmp snmp = null;
    private TransportMapping<?> transport = null;

    @PostConstruct
    public void startListener() {
        new Thread(() -> {
            try {
                Address listenAddress = GenericAddress.parse("udp:0.0.0.0/" + trapPort);
                transport = new DefaultUdpTransportMapping((UdpAddress) listenAddress);
                snmp = new Snmp(transport);

                snmp.getMessageDispatcher().addMessageProcessingModel(new MPv1());
                snmp.getMessageDispatcher().addMessageProcessingModel(new MPv2c());

                SecurityProtocols.getInstance().addDefaultProtocols();
                snmp.addCommandResponder(this);
                transport.listen();

                System.out.println("SNMP Trap Listener started on port " + trapPort);
            } catch (Exception e) {
                System.err.println("Failed to start SNMP Trap Listener on port " + trapPort + ": " + e.getMessage());
            }
        }).start();
    }

    @Override
    public void processPdu(CommandResponderEvent event) {
        try {
            if (event == null || event.getPDU() == null) {
                return;
            }

            PDU pdu = event.getPDU();
            String sourceIp = "Unknown";
            if (event.getPeerAddress() != null) {
                sourceIp = event.getPeerAddress().toString();
                if (sourceIp.contains("/")) {
                    sourceIp = sourceIp.substring(0, sourceIp.indexOf("/"));
                }
            }

            String trapOid = "Unknown";
            StringBuilder messageBuilder = new StringBuilder();

            for (int i = 0; i < pdu.size(); i++) {
                VariableBinding vb = pdu.get(i);
                if (i == 0) {
                    trapOid = vb.getOid().toString();
                }
                messageBuilder.append(vb.getOid()).append(" = ").append(vb.getVariable()).append("; ");
            }

            String message = messageBuilder.toString();
            if (message.length() > 1900) {
                message = message.substring(0, 1900);
            }

            TrapLog log = new TrapLog(sourceIp, trapOid, message, LocalDateTime.now());
            trapLogRepository.save(log);

            System.out.println("Received Trap from " + sourceIp + " [OID: " + trapOid + "]: " + message);

        } catch (Exception e) {
            System.err.println("Error processing SNMP Trap: " + e.getMessage());
        }
    }

    @PreDestroy
    public void stopListener() {
        try {
            if (snmp != null) {
                snmp.close();
            }
            if (transport != null) {
                transport.close();
            }
        } catch (IOException ignored) {}
    }
}
