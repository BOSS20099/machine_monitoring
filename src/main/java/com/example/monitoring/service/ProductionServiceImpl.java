package com.example.monitoring.service;

import com.example.monitoring.dto.ProductionDTO;
import com.example.monitoring.dto.StatisticsDTO;
import com.example.monitoring.model.Machine;
import com.example.monitoring.model.ProductionRecord;
import com.example.monitoring.repository.MachineRepository;
import com.example.monitoring.repository.ProductionRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductionServiceImpl implements ProductionService {
    private final ProductionRecordRepository productionRepository;
    private final MachineRepository machineRepository;

    @Override
    public List<ProductionDTO> getAllProductions() {
        return productionRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ProductionDTO getProduction(Long id) {
        ProductionRecord record = productionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Production record not found"));
        return convertToDTO(record);
    }

    @Override
    public ProductionDTO createProduction(ProductionDTO productionDTO) {
        Machine machine = machineRepository.findById(productionDTO.getMachineId())
                .orElseThrow(() -> new RuntimeException("Machine not found"));
        ProductionRecord record = new ProductionRecord();
        record.setMachine(machine);
        record.setDate(productionDTO.getDate());
        record.setQuantity(productionDTO.getQuantity());
        record.setDurationMinutes(productionDTO.getDurationMinutes());
        ProductionRecord saved = productionRepository.save(record);
        return convertToDTO(saved);
    }

    @Override
    public ProductionDTO updateProduction(Long id, ProductionDTO productionDTO) {
        ProductionRecord record = productionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Production record not found"));
        // On peut mettre à jour seulement la quantité et la durée, mais pas la machine ni la date
        if (productionDTO.getQuantity() != null) {
            record.setQuantity(productionDTO.getQuantity());
        }
        if (productionDTO.getDurationMinutes() != null) {
            record.setDurationMinutes(productionDTO.getDurationMinutes());
        }
        ProductionRecord updated = productionRepository.save(record);
        return convertToDTO(updated);
    }

    @Override
    public void deleteProduction(Long id) {
        try {
            productionRepository.deleteById(id);
            log.info("✅ Production record {} deleted", id);
        } catch (Exception e) {
            log.error("❌ Error deleting production record {}: {}", id, e.getMessage());
            throw e;
        }
    }

    @Override
    public StatisticsDTO getWeeklyStatistics(Long machineId) {
        Machine machine = machineRepository.findById(machineId)
                .orElseThrow(() -> new RuntimeException("Machine not found"));
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(6);

        List<ProductionRecord> records = productionRepository
                .findByMachineAndDateBetween(machine, startDate, endDate);

        int totalQuantity = 0;
        for (ProductionRecord r : records) {
            Integer qty = r.getQuantity();
            if (qty != null) {
                totalQuantity += qty;
            }
        }
        double average = records.isEmpty() ? 0 : totalQuantity / (double) records.size();

        Map<LocalDate, Integer> dailyBreakdown = new HashMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            int sum = 0;
            for (ProductionRecord r : records) {
                LocalDate rDate = r.getDate();
                Integer qty = r.getQuantity();
                if (rDate != null && rDate.equals(date) && qty != null) {
                    sum += qty;
                }
            }
            dailyBreakdown.put(date, sum);
        }

        StatisticsDTO stats = new StatisticsDTO();
        stats.setMachineId(machineId);
        stats.setMachineName(machine.getName());
        stats.setTotalQuantityLastWeek(totalQuantity);
        stats.setAverageDailyProduction(average);
        stats.setDailyBreakdown(dailyBreakdown);
        return stats;
    }

    @Override
    public List<ProductionDTO> getProductionsByMachineAndDateRange(Long machineId, LocalDate start, LocalDate end) {
        // Verify machine exists
        machineRepository.findById(machineId)
                .orElseThrow(() -> new RuntimeException("Machine not found"));
        return productionRepository.findByMachineIdAndDateBetweenWithMachine(machineId, start, end).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void resetAllProductions() {
        long count = productionRepository.count();
        productionRepository.deleteAll();
        // Réinitialiser la séquence d'ID pour que les prochains enregistrements recommencent à ID=1
        productionRepository.resetAutoIncrement();
        log.info("✅ Reset complete: {} production records deleted and ID sequence reset to 1", count);
    }

    private ProductionDTO convertToDTO(ProductionRecord record) {
        ProductionDTO dto = new ProductionDTO();
        dto.setId(record.getId());
        dto.setMachineId(record.getMachine().getId());
        dto.setMachineName(record.getMachine().getName());
        dto.setDate(record.getDate());
        dto.setQuantity(record.getQuantity());
        dto.setDurationMinutes(record.getDurationMinutes());
        return dto;
    }
}