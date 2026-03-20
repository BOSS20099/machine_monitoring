package com.example.monitoring.repository;

import com.example.monitoring.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByMachineIdOrderByTimestampDesc(Long machineId);
    
    @Query("SELECT DISTINCT a FROM Alert a JOIN FETCH a.machine m WHERE m.id = :machineId ORDER BY a.timestamp DESC")
    List<Alert> findByMachineIdWithMachine(@Param("machineId") Long machineId);
}