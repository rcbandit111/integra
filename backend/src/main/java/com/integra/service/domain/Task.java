package com.integra.service.domain;

import java.time.Instant;

public record Task(
        Long id,
        String name,
        String content,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String resourceType,
        Long resourceId,
        TaskStatus status) {
}
