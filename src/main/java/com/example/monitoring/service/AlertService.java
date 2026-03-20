package com.example.monitoring.service;

import com.example.monitoring.dto.AlertDTO;
import java.util.List;

public interface AlertService {
    List<AlertDTO> getAllAlerts();
    List<AlertDTO> getAlertsForMachine(Long machineId);
    AlertDTO createAlert(AlertDTO alertDTO);
    void deleteAlert(Long id);
}