package com.integra.service.domain;

import java.time.Instant;

public record ApiKey(
        Long id,
        String name,
        String apiKey,
        Instant expireDate,
        Instant createdAt,
        Instant updatedAt,
        String createdBy) {
}
