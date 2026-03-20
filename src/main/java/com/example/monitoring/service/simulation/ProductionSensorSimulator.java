package com.example.monitoring.service.simulation;

import com.example.monitoring.model.Machine;
import com.example.monitoring.model.ProductionRecord;
import com.example.monitoring.repository.MachineRepository;
import com.example.monitoring.repository.ProductionRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Random;
import java.util.HashMap;
import java.util.Map;
import java.util.HashSet;
import java.util.Set;
import java.util.Collections;
import java.util.concurrent.atomic.AtomicBoolean;

@Component
@RequiredArgsConstructor
@Slf4j
public class ProductionSensorSimulator implements SensorSimulator {
    private final MachineRepository machineRepository;
    private final ProductionRecordRepository productionRepository;
    private final ProductionDataService productionDataService;
    private Random random = new Random();
    private final AtomicBoolean running = new AtomicBoolean(false);
    private final Set<Long> activeMachines = Collections.synchronizedSet(new HashSet<>());
    
    // Seuils de déclenchement des alertes
    private static final int MIN_PRODUCTION_QUANTITY = 5;        // Production minimale acceptée (seuil d'alerte si < 5)
    private static final int MAX_DURATION_CENTIMES = 100;        // Durée maximale acceptée (100 centièmes = 60 secondes)
    private static final int MIN_DURATION_CENTIMES = 0;          // Durée minimale acceptée
    
    // Map pour éviter les alertes en doublon
    private final Map<Long, LocalDateTime> lastAlertTime = new HashMap<>();
    private static final long ALERT_COOLDOWN_MINUTES = 15;       // Cooldown entre alertes pour la même machine

    @Override
    public void startSimulation() {
        if (running.get()) {
            log.warn("⚠️ Simulation already running!");
            return;
        }
        
        try {
            running.set(true);
            activeMachines.clear();  // Réinitialiser l'ensemble des machines actives
            lastAlertTime.clear(); // Réinitialiser les temps d'alerte
            
            List<Machine> machines = machineRepository.findAll();
            if (machines.isEmpty()) {
                log.warn("⚠️ No machines found in database!");
                running.set(false);
                return;
            }
            
            log.info("🚀 Starting simulation with {} total machines", machines.size());
            
            // Filtrer les machines ACTIVE
            int activeCount = 0;
            for (Machine machine : machines) {
                if ("ACTIVE".equalsIgnoreCase(machine.getStatus())) {
                    activeCount++;
                    Long machineId = machine.getId();
                    log.info("✅ [{}] {} - Launching async simulation (Machine #{}/{})", 
                             activeCount, machine.getName(), activeCount, 
                             (int) machines.stream().filter(m -> "ACTIVE".equalsIgnoreCase(m.getStatus())).count());
                    
                    // Ajouter au set AVANT de lancer le thread
                    activeMachines.add(machineId);
                    
                    // Lancer le thread asynchrone
                    simulateMachineByIdAsync(machineId);
                    
                    // Petit délai pour s'assurer que chaque thread se lance correctement
                    try {
                        Thread.sleep(100);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                } else {
                    log.debug("⏭️  Skipping {} with status {}", machine.getName(), machine.getStatus());
                }
            }
            
            log.info("✅ SIMULATION STARTED: {} machines launched ✅", activeCount);
            if (activeCount == 0) {
                log.warn("⚠️  WARNING: No ACTIVE machines found!");
                running.set(false);
            }
        } catch (Exception e) {
            log.error("❌ Error starting simulation", e);
            running.set(false);
            activeMachines.clear();
            throw e;
        }
    }
    
    @Async
    private void simulateMachineByIdAsync(Long machineId) {
        try {
            log.info("🔄 [ASYNC START] Thread started for machine ID {}", machineId);
            // Récupérer la machine depuis la base de données dans le contexte du thread asynchrone
            Machine machine = machineRepository.findById(machineId).orElse(null);
            if (machine == null) {
                log.error("❌ [ASYNC ERROR] Machine with ID {} not found in database!", machineId);
                return;
            }
            log.info("✅ [ASYNC FOUND] Machine found: {}. Starting simulation loop...", machine.getName());
            simulateMachine(machine);
            log.info("🛑 [ASYNC END] Simulation thread ended for machine: {}", machine.getName());
        } catch (Exception e) {
            log.error("❌ [ASYNC FATAL] Error in async simulation for machine ID {}: {}", machineId, e.getMessage(), e);
        }
    }
    


    @Override
    public void stopSimulation() {
        if (!running.get()) {
            log.warn("⚠️ Simulation is not running!");
            return;
        }
        
        log.info("🛑 [STOP SIGNAL] Stopping all simulation threads... (currently {} machines active)", activeMachines.size());
        running.set(false);
        activeMachines.clear();  // Vider l'ensemble des machines actives pour arrêter tous les threads
        log.info("🛑 [STOP COMPLETE] Stop signal sent successfully");
        
        // Attendre un bit pour que les threads se terminent gracefully
        try {
            Thread.sleep(2000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    @Override
    public boolean isRunning() {
        return running.get();
    }

    private void simulateMachine(Machine machine) {
        Long machineId = machine.getId();
        log.info("🤖 [{}] Simulation thread STARTED (is in active set: {})", 
                 machine.getName(), activeMachines.contains(machineId));
        int cycleCount = 0;
        
        // Boucle tant que cette machine est dans l'ensemble des machines actives ET que la simulation est en cours
        while (running.get() && activeMachines.contains(machineId)) {
            try {
                cycleCount++;
                
                // Délai réaliste entre les générations (5-10 secondes) pour simulation plus logique
                long sleepTime = 5000 + random.nextInt(5000); // 5-10 secondes
                long elapsed = 0;
                // Vérifier running et activeMachines dans la boucle de sleep
                while (elapsed < sleepTime && running.get() && activeMachines.contains(machineId)) {
                    Thread.sleep(Math.min(500, sleepTime - elapsed));
                    elapsed += 500;
                }
                
                // Vérification double avant de continuer
                if (!running.get() || !activeMachines.contains(machineId)) {
                    log.info("🛑 [{}] Simulation stopped gracefully after {} cycles", machine.getName(), cycleCount);
                    break;
                }
                
                try {
                    generateProductionData(machine);
                    checkAlertConditions(machine);
                } catch (Exception e) {
                    log.error("❌ [{}] Error during cycle #{}: {}", machine.getName(), cycleCount, e.getMessage());
                }
            } catch (InterruptedException e) {
                log.warn("⚠️  [{}] Simulation thread interrupted", machine.getName());
                Thread.currentThread().interrupt();
                break;
            } catch (Exception e) {
                log.error("❌ [{}] Unexpected error in simulation loop: {}", machine.getName(), e.getMessage(), e);
            }
        }
        
        // Retirer du set quand on termine
        activeMachines.remove(machineId);
        log.info("🛑 [{}] Simulation thread FULLY STOPPED (completed {} cycles total)", machine.getName(), cycleCount);
    }

    private void generateProductionData(Machine machine) {
        // Simulation réaliste : production progressive de 3-8 unités tous les 5-10 secondes
        int durationCentimutes;
        int quantity;
        
        // 95% de chance : production normale
        if (random.nextInt(100) < 95) {
            // Quantité normale : 3-8 unités
            quantity = 3 + random.nextInt(6);  // Entre 3 et 8
            // Durée courte : 5-15 centièmes de minute (3-9 secondes pour produire 3-8 unités)
            durationCentimutes = 5 + random.nextInt(10);
        } else {
            // 5% de chance : production ralentie/problème mineur
            // Quantité réduite : 1-3 unités
            quantity = 1 + random.nextInt(3);
            // Durée plus longue
            durationCentimutes = 20 + random.nextInt(15);  // 20-34 centièmes
        }
        
        log.debug("📊 [{}] Generating: quantity={} units, duration={} centièmes", 
                  machine.getName(), quantity, durationCentimutes);
        productionDataService.saveProductionRecord(machine, LocalDate.now(), quantity, durationCentimutes);
    }

    /**
     * Vérifie les conditions d'alerte basées sur les données de production
     */
    private void checkAlertConditions(Machine machine) {
        LocalDateTime now = LocalDateTime.now();
        
        // Vérifier si on peut générer une alerte (cooldown)
        if (!canGenerateAlert(machine.getId(), now)) {
            return;
        }
        
        // Condition 0 : Vérifier si la machine est en maintenance
        if ("MAINTENANCE".equalsIgnoreCase(machine.getStatus())) {
            createAlert(machine, "MAINTENANCE", 
                    String.format("Machine en maintenance - production suspendue"));
            recordAlertTime(machine.getId(), now);
            return;
        }
        
        // Récupérer le dernier enregistrement de production
        List<ProductionRecord> recentRecords = productionRepository
                .findByMachineAndDateBetween(machine, LocalDate.now(), LocalDate.now());
        
        if (recentRecords.isEmpty()) {
            createAlert(machine, "NO_DATA", "Aucune donnée de production reçue depuis plus de 1 heure");
            recordAlertTime(machine.getId(), now);
            return;
        }
        
        // Vérifier la dernière production
        ProductionRecord lastRecord = recentRecords.get(recentRecords.size() - 1);
        
        // Condition 1 : Production trop faible
        if (lastRecord.getQuantity() != null && lastRecord.getQuantity() < MIN_PRODUCTION_QUANTITY) {
            createAlert(machine, "LOW_PRODUCTION", 
                    String.format("Production faible détectée : %d unités (seuil : %d)", 
                                  lastRecord.getQuantity(), MIN_PRODUCTION_QUANTITY));
            recordAlertTime(machine.getId(), now);
            return;
        }
        
        // Condition 2 : Durée excessive
        if (lastRecord.getDurationMinutes() != null && lastRecord.getDurationMinutes() > MAX_DURATION_CENTIMES) {
            createAlert(machine, "EXCESSIVE_DURATION", 
                    String.format("Durée excessive détectée : %d centièmes de minute (seuil : %d)", 
                                  lastRecord.getDurationMinutes(), MAX_DURATION_CENTIMES));
            recordAlertTime(machine.getId(), now);
            return;
        }
        
        // Condition 3 : Durée anormalement courte (problème technique)
        if (lastRecord.getDurationMinutes() != null && lastRecord.getDurationMinutes() < MIN_DURATION_CENTIMES) {
            createAlert(machine, "SHORT_DURATION", 
                    String.format("Durée anormalement courte : %d centièmes de minute (minimum : %d)", 
                                  lastRecord.getDurationMinutes(), MIN_DURATION_CENTIMES));
            recordAlertTime(machine.getId(), now);
        }
    }

    /**
     * Vérifie si on peut générer une alerte (système de cooldown)
     */
    private boolean canGenerateAlert(Long machineId, LocalDateTime now) {
        LocalDateTime lastAlert = lastAlertTime.get(machineId);
        
        if (lastAlert == null) {
            return true;
        }
        
        long minutesSinceLastAlert = ChronoUnit.MINUTES.between(lastAlert, now);
        return minutesSinceLastAlert >= ALERT_COOLDOWN_MINUTES;
    }

    /**
     * Enregistre le moment de la dernière alerte pour une machine
     */
    private void recordAlertTime(Long machineId, LocalDateTime time) {
        lastAlertTime.put(machineId, time);
    }

    /**
     * Crée une alerte avec type et message spécifiques
     */
    private void createAlert(Machine machine, String type, String message) {
        // Appeler le service transactionnel pour la sauvegarde
        productionDataService.saveAlert(machine, type, message);
    }
}

