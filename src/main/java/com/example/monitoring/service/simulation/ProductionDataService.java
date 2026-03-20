package com.example.monitoring.service.simulation;

import com.example.monitoring.model.Machine;
import com.example.monitoring.model.ProductionRecord;
import com.example.monitoring.model.Alert;
import com.example.monitoring.repository.AlertRepository;
import com.example.monitoring.repository.ProductionRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductionDataService {
    private final ProductionRecordRepository productionRepository;
    private final AlertRepository alertRepository;

    /**
     * Crée et sauvegarde un enregistrement de production en base de données
     */
    public void saveProductionRecord(Machine machine, LocalDate date, Integer quantity, Integer durationMinutes) {
        ProductionRecord record = new ProductionRecord();
        record.setMachine(machine);
        record.setDate(date);
        record.setQuantity(quantity);
        record.setDurationMinutes(durationMinutes);
        
        productionRepository.save(record);
        log.info("✅ Production data saved for machine {}: qty={}, duration={} min", 
                 machine.getName(), quantity, durationMinutes);
    }

    /**
     * Crée et sauvegarde une alerte en base de données
     */
    public void saveAlert(Machine machine, String type, String message) {
        Alert alert = new Alert();
        alert.setMachine(machine);
        alert.setTimestamp(LocalDateTime.now());
        alert.setType(type);
        alert.setMessage(message);
        
        alertRepository.save(alert);
        log.warn("⚠️  Alert [{}] generated for machine {}: {}", type, machine.getName(), message);
    }
}
