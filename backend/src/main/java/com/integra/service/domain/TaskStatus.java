package com.integra.service.domain;

public enum TaskStatus {
    Active,
    Archived;

    public static TaskStatus parse(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("status is required");
        }

        return switch (value.trim()) {
            case "Active", "active" -> Active;
            case "Archived", "archived" -> Archived;
            default -> throw new IllegalArgumentException("status must be Active or Archived");
        };
    }
}
