package com.example.snmpmonitor.repository;

import com.example.snmpmonitor.model.AlertLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertLogRepository extends JpaRepository<AlertLog, Long> {
    List<AlertLog> findAllByOrderByTimestampDesc();
    long countByAcknowledgedFalse();
}
