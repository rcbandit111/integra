package com.integra.service.domain;

import java.time.OffsetDateTime;

public record ListCriteria(
        String name,
        OffsetDateTime createdFrom,
        OffsetDateTime createdTo,
        int offset,
        int limit) {
}
