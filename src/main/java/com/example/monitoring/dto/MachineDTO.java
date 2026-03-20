package com.example.monitoring.dto;

import lombok.Data;

@Data
public class MachineDTO {
    private Long id;
    private String name;
    private String status;
    private String type;
    private String location;
}