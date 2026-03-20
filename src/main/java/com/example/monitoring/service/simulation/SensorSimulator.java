package com.example.monitoring.service.simulation;

public interface SensorSimulator {
    void startSimulation();
    void stopSimulation();
    boolean isRunning();
}