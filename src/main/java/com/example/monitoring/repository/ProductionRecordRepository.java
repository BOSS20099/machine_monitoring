package com.example.monitoring.repository;

import com.example.monitoring.model.Machine;
import com.example.monitoring.model.ProductionRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

public interface ProductionRecordRepository extends JpaRepository<ProductionRecord, Long> {
    List<ProductionRecord> findByMachineAndDateBetween(Machine machine, LocalDate start, LocalDate end);
    
    @Query("SELECT SUM(p.quantity) FROM ProductionRecord p WHERE p.machine = :machine AND p.date = :date")
    Integer sumQuantityByMachineAndDate(@Param("machine") Machine machine, @Param("date") LocalDate date);
    
    @Query("SELECT DISTINCT p FROM ProductionRecord p JOIN FETCH p.machine WHERE p.machine.id = :machineId AND p.date BETWEEN :start AND :end")
    List<ProductionRecord> findByMachineIdAndDateBetweenWithMachine(@Param("machineId") Long machineId, @Param("start") LocalDate start, @Param("end") LocalDate end);
    
    @Modifying
    @Transactional
    @Query(value = "ALTER TABLE production_records AUTO_INCREMENT = 1", nativeQuery = true)
    void resetAutoIncrement();
    
    @Modifying
    @Transactional
    @Query(value = "SELECT COALESCE(MAX(id) + 1, 1) FROM production_records", nativeQuery = true)
    Integer getNextAutoIncrement();
}