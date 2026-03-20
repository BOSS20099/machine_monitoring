package com.example.monitoring;

import com.example.monitoring.model.Machine;
import com.example.monitoring.repository.MachineRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {
    private final MachineRepository machineRepository;

    @Override
    public void run(String... args) throws Exception {
        // Initialiser les machines
        initializeMachines();
    }
    
    // Suppression de la méthode initializeUsers() - Plus de création automatique d'utilisateurs
    
    private void initializeMachines() {
        // Vérifier si des machines existent déjà
        if (machineRepository.count() > 0) {
            log.info("Machines déjà présentes en base de données. Pas d'initialisation nécessaire.");
            return;
        }

        // Créer des machines de test
        Machine machine1 = new Machine();
        machine1.setName("Chaîne d'assemblage 1");
        machine1.setStatus("ACTIVE");
        machine1.setType("Conveyor");
        machine1.setLocation("Atelier A");

        Machine machine2 = new Machine();
        machine2.setName("Presse hydraulique");
        machine2.setStatus("ACTIVE");
        machine2.setType("Press");
        machine2.setLocation("Atelier B");

        Machine machine3 = new Machine();
        machine3.setName("Robot de soudage");
        machine3.setStatus("ACTIVE");
        machine3.setType("Robot");
        machine3.setLocation("Atelier C");

        Machine machine4 = new Machine();
        machine4.setName("Découpeuse laser");
        machine4.setStatus("ACTIVE");
        machine4.setType("Laser");
        machine4.setLocation("Atelier D");

        machineRepository.save(machine1);
        machineRepository.save(machine2);
        machineRepository.save(machine3);
        machineRepository.save(machine4);

        log.info("4 machines initialisées en base de données");
    }
}
