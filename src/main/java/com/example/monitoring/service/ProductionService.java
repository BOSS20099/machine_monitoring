package com.example.monitoring.service;

import com.example.monitoring.dto.ProductionDTO;
import com.example.monitoring.dto.StatisticsDTO;
import java.time.LocalDate;
import java.util.List;

public interface ProductionService {
    List<ProductionDTO> getAllProductions();
    ProductionDTO getProduction(Long id);
    ProductionDTO createProduction(ProductionDTO productionDTO);
    ProductionDTO updateProduction(Long id, ProductionDTO productionDTO);
    void deleteProduction(Long id);
    void resetAllProductions();
    StatisticsDTO getWeeklyStatistics(Long machineId);
    List<ProductionDTO> getProductionsByMachineAndDateRange(Long machineId, LocalDate start, LocalDate end);
}