package com.example.monitoring.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AlertDTO {
    private Long id;
    private Long machineId;
    private String machineName;
    private LocalDateTime timestamp;
    private String message;
    private String type;
}