package com.integra.service.web;

import com.integra.service.domain.ListCriteria;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;

final class ListQuery {

    static final int DEFAULT_LIMIT = 20;
    static final int MAX_LIMIT = 100;

    private ListQuery() {
    }

    static ListCriteria parse(String name, String createdAt, Integer offset, Integer limit) {
        int resolvedOffset = offset == null ? 0 : offset;
        int resolvedLimit = limit == null ? DEFAULT_LIMIT : limit;

        if (resolvedOffset < 0) {
            throw new IllegalArgumentException("offset must be 0 or greater");
        }
        if (resolvedLimit < 1 || resolvedLimit > MAX_LIMIT) {
            throw new IllegalArgumentException("limit must be between 1 and " + MAX_LIMIT);
        }

        String resolvedName = name == null || name.isBlank() ? null : name.trim();
        CreatedAtRange range = parseCreatedAt(createdAt);
        return new ListCriteria(
                resolvedName,
                range == null ? null : range.fromInclusive(),
                range == null ? null : range.toExclusive(),
                resolvedOffset,
                resolvedLimit);
    }

    private static CreatedAtRange parseCreatedAt(String createdAt) {
        if (createdAt == null || createdAt.isBlank()) {
            return null;
        }

        String value = createdAt.trim();
        try {
            if (value.length() == 10) {
                return CreatedAtRange.ofUtcDay(LocalDate.parse(value));
            }

            Instant instant;
            try {
                instant = Instant.parse(value);
            } catch (DateTimeParseException ignored) {
                try {
                    instant = OffsetDateTime.parse(value).toInstant();
                } catch (DateTimeParseException ignoredAgain) {
                    instant = LocalDateTime.parse(value).toInstant(ZoneOffset.UTC);
                }
            }
            return CreatedAtRange.ofUtcDay(instant.atOffset(ZoneOffset.UTC).toLocalDate());
        } catch (DateTimeException exception) {
            throw new IllegalArgumentException(
                    "created_at must be a date (YYYY-MM-DD) or ISO-8601 timestamp");
        }
    }

    private record CreatedAtRange(OffsetDateTime fromInclusive, OffsetDateTime toExclusive) {
        static CreatedAtRange ofUtcDay(LocalDate date) {
            OffsetDateTime from = date.atStartOfDay().atOffset(ZoneOffset.UTC);
            return new CreatedAtRange(from, from.plusDays(1));
        }
    }
}
