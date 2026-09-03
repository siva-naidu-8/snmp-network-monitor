package com.example.snmpmonitor.repository;

import com.example.snmpmonitor.model.PollResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PollResultRepository extends JpaRepository<PollResult, Long> {

    List<PollResult> findByDeviceIdOrderByTimestampDesc(Long deviceId);

    @Query("SELECT p FROM PollResult p WHERE p.device.id = :deviceId AND p.oid = :oid ORDER BY p.timestamp ASC")
    List<PollResult> findByDeviceIdAndOidOrderByTimestampAsc(@Param("deviceId") Long deviceId, @Param("oid") String oid);

    @Query("SELECT MAX(p.timestamp) FROM PollResult p")
    Object findLatestPollTimestamp();
}
