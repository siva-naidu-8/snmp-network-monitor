package com.example.snmpmonitor.repository;

import com.example.snmpmonitor.model.Device;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DeviceRepository extends JpaRepository<Device, Long> {

    Optional<Device> findByIpAddressAndPort(String ipAddress, Integer port);
    
    long countByStatus(String status);
}
