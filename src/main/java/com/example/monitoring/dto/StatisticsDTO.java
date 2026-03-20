package com.example.monitoring.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StatisticsDTO {
    private Long machineId;
    private String machineName;
    private Integer totalQuantityLastWeek;
    private Double averageDailyProduction;
    private Map<LocalDate, Integer> dailyBreakdown;
}
