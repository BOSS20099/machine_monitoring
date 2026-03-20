package com.example.monitoring.controller;

import com.example.monitoring.service.simulation.SensorSimulator;
import com.example.monitoring.repository.ProductionRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/simulation")
@RequiredArgsConstructor
@Slf4j
public class SimulationController {

    private final SensorSimulator simulator;
    private final ProductionRecordRepository productionRepository;

    @PostMapping("/start")
    public ResponseEntity<Map<String, Object>> startSimulation() {
        Map<String, Object> response = new HashMap<>();
        try {
            log.info("Demande de démarrage de la simulation globale");
            simulator.startSimulation();
            response.put("success", true);
            response.put("message", "Simulation globale démarrée avec succès");
            response.put("status", "RUNNING");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Erreur lors du démarrage de la simulation", e);
            response.put("success", false);
            response.put("message", "Erreur: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/stop")
    public ResponseEntity<Map<String, Object>> stopSimulation() {
        Map<String, Object> response = new HashMap<>();
        try {
            log.info("Demande d'arrêt de la simulation globale");
            simulator.stopSimulation();
            response.put("success", true);
            response.put("message", "Simulation globale arrêtée avec succès");
            response.put("status", "STOPPED");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Erreur lors de l'arrêt de la simulation", e);
            response.put("success", false);
            response.put("message", "Erreur: " + e.getMessage());
            response.put("status", "ERROR");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getSimulationStatus() {
        Map<String, Object> response = new HashMap<>();
        try {
            boolean running = simulator.isRunning();
            long recordCount = productionRepository.count();
            response.put("success", true);
            response.put("status", running ? "RUNNING" : "STOPPED");
            response.put("running", running);
            response.put("recordCount", recordCount);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du statut", e);
            response.put("success", false);
            response.put("message", "Erreur: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}