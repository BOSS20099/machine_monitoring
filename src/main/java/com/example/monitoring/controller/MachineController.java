package com.example.monitoring.controller;

import com.example.monitoring.dto.MachineDTO;
import com.example.monitoring.service.MachineService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/machines")
@RequiredArgsConstructor
public class MachineController {
    private final MachineService machineService;

    @GetMapping
    public List<MachineDTO> getAllMachines() {
        return machineService.getAllMachines();
    }

    @GetMapping("/{id}")
    public MachineDTO getMachine(@PathVariable Long id) {
        return machineService.getMachine(id);
    }

    @PostMapping
    public MachineDTO createMachine(@RequestBody MachineDTO machineDTO) {
        return machineService.createMachine(machineDTO);
    }

    @PutMapping("/{id}")
    public MachineDTO updateMachine(@PathVariable Long id, @RequestBody MachineDTO machineDTO) {
        return machineService.updateMachine(id, machineDTO);
    }

    @DeleteMapping("/{id}")
    public void deleteMachine(@PathVariable Long id) {
        machineService.deleteMachine(id);
    }
}