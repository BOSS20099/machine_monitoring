package com.example.monitoring.controller;

import com.example.monitoring.dto.AlertDTO;
import com.example.monitoring.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {
    private final AlertService alertService;

    @GetMapping
    public List<AlertDTO> getAllAlerts() {
        return alertService.getAllAlerts();
    }

    @GetMapping("/machine/{machineId}")
    public List<AlertDTO> getAlertsForMachine(@PathVariable Long machineId) {
        return alertService.getAlertsForMachine(machineId);
    }

    @PostMapping
    public AlertDTO createAlert(@RequestBody AlertDTO alertDTO) {
        return alertService.createAlert(alertDTO);
    }

    @DeleteMapping("/{id}")
    public void deleteAlert(@PathVariable Long id) {
        alertService.deleteAlert(id);
    }
}