package com.example.monitoring.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Machine {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String status; // ACTIVE, STOPPED, MAINTENANCE
    private String type;
    private String location;
}