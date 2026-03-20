package com.example.monitoring.service;

import com.example.monitoring.dto.MachineDTO;
import java.util.List;

public interface MachineService {
    List<MachineDTO> getAllMachines();
    MachineDTO getMachine(Long id);
    MachineDTO createMachine(MachineDTO machineDTO);
    MachineDTO updateMachine(Long id, MachineDTO machineDTO);
    void deleteMachine(Long id);
}