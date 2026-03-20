package com.example.monitoring.controller;

import com.example.monitoring.dto.ProductionDTO;
import com.example.monitoring.dto.StatisticsDTO;
import com.example.monitoring.service.ProductionService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/productions")
@RequiredArgsConstructor
public class ProductionController {
    private final ProductionService productionService;

    @GetMapping
    public List<ProductionDTO> getAllProductions() {
        return productionService.getAllProductions();
    }

    @GetMapping("/{id}")
    public ProductionDTO getProduction(@PathVariable Long id) {
        return productionService.getProduction(id);
    }

    @PostMapping
    public ProductionDTO createProduction(@RequestBody ProductionDTO productionDTO) {
        return productionService.createProduction(productionDTO);
    }

    @PutMapping("/{id}")
    public ProductionDTO updateProduction(@PathVariable Long id, @RequestBody ProductionDTO productionDTO) {
        return productionService.updateProduction(id, productionDTO);
    }

    @DeleteMapping("/{id}")
    public void deleteProduction(@PathVariable Long id) {
        productionService.deleteProduction(id);
    }

    @DeleteMapping("/reset/all")
    public void resetAllProductions() {
        productionService.resetAllProductions();
    }

    @GetMapping("/machine/{machineId}/last-week")
    public StatisticsDTO getStatisticsForLastWeek(@PathVariable Long machineId) {
        return productionService.getWeeklyStatistics(machineId);
    }

    @GetMapping("/machine/{machineId}/range")
    public List<ProductionDTO> getProductionsByDateRange(
            @PathVariable Long machineId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return productionService.getProductionsByMachineAndDateRange(machineId, start, end);
    }
}