package com.example.monitoring.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class ProductionDTO {
    private Long id;
    private Long machineId;
    private String machineName;
    private LocalDate date;
    private Integer quantity;
    private Integer durationMinutes;
}