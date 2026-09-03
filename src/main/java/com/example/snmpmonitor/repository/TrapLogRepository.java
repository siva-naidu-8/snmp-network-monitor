package com.example.snmpmonitor.repository;

import com.example.snmpmonitor.model.TrapLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrapLogRepository extends JpaRepository<TrapLog, Long> {

    List<TrapLog> findAllByOrderByTimestampDesc();
}
