package com.example.monitoring.service;

import com.example.monitoring.dto.AlertDTO;
import com.example.monitoring.model.Alert;
import com.example.monitoring.model.Machine;
import com.example.monitoring.repository.AlertRepository;
import com.example.monitoring.repository.MachineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AlertServiceImpl implements AlertService {
    private final AlertRepository alertRepository;
    private final MachineRepository machineRepository;

    @Override
    public List<AlertDTO> getAllAlerts() {
        return alertRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AlertDTO> getAlertsForMachine(Long machineId) {
        return alertRepository.findByMachineIdWithMachine(machineId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public AlertDTO createAlert(AlertDTO alertDTO) {
        Machine machine = machineRepository.findById(alertDTO.getMachineId())
                .orElseThrow(() -> new RuntimeException("Machine not found"));
        Alert alert = new Alert();
        alert.setMachine(machine);
        alert.setTimestamp(alertDTO.getTimestamp());
        alert.setMessage(alertDTO.getMessage());
        alert.setType(alertDTO.getType());
        Alert saved = alertRepository.save(alert);
        return convertToDTO(saved);
    }

    @Override
    public void deleteAlert(Long id) {
        alertRepository.deleteById(id);
    }

    private AlertDTO convertToDTO(Alert alert) {
        AlertDTO dto = new AlertDTO();
        dto.setId(alert.getId());
        dto.setMachineId(alert.getMachine().getId());
        dto.setMachineName(alert.getMachine().getName());
        dto.setTimestamp(alert.getTimestamp());
        dto.setMessage(alert.getMessage());
        dto.setType(alert.getType());
        return dto;
    }
}