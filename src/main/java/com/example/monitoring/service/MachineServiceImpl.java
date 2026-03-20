package com.example.monitoring.service;

import com.example.monitoring.dto.MachineDTO;
import com.example.monitoring.model.Machine;
import com.example.monitoring.repository.MachineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MachineServiceImpl implements MachineService {
    private final MachineRepository machineRepository;

    @Override
    public List<MachineDTO> getAllMachines() {
        return machineRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public MachineDTO getMachine(Long id) {
        Machine machine = machineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Machine not found"));
        return convertToDTO(machine);
    }

    @Override
    public MachineDTO createMachine(MachineDTO machineDTO) {
        Machine machine = convertToEntity(machineDTO);
        Machine saved = machineRepository.save(machine);
        return convertToDTO(saved);
    }

    @Override
    public MachineDTO updateMachine(Long id, MachineDTO machineDTO) {
        Machine machine = machineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Machine not found"));
        machine.setName(machineDTO.getName());
        machine.setStatus(machineDTO.getStatus());
        machine.setType(machineDTO.getType());
        machine.setLocation(machineDTO.getLocation());
        Machine updated = machineRepository.save(machine);
        return convertToDTO(updated);
    }

    @Override
    public void deleteMachine(Long id) {
        machineRepository.deleteById(id);
    }

    private MachineDTO convertToDTO(Machine machine) {
        MachineDTO dto = new MachineDTO();
        dto.setId(machine.getId());
        dto.setName(machine.getName());
        dto.setStatus(machine.getStatus());
        dto.setType(machine.getType());
        dto.setLocation(machine.getLocation());
        return dto;
    }

    private Machine convertToEntity(MachineDTO dto) {
        Machine machine = new Machine();
        machine.setName(dto.getName());
        machine.setStatus(dto.getStatus());
        machine.setType(dto.getType());
        machine.setLocation(dto.getLocation());
        return machine;
    }
}