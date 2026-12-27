package com.integra.service.domain;

import static com.integra.service.jooq.tables.ApiKeys.API_KEYS;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

import org.jooq.Condition;
import org.jooq.DSLContext;
import org.jooq.impl.DSL;

@ApplicationScoped
public class ApiKeyRepository {

    private final DSLContext dsl;

    @Inject
    public ApiKeyRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

    public List<ApiKey> search(ListCriteria criteria) {
        return dsl.select(
                        API_KEYS.ID,
                        API_KEYS.NAME,
                        API_KEYS.API_KEY,
                        API_KEYS.EXPIRE_DATE,
                        API_KEYS.CREATED_AT,
                        API_KEYS.UPDATED_AT,
                        API_KEYS.CREATED_BY)
                .from(API_KEYS)
                .where(apiKeyCondition(criteria))
                .orderBy(API_KEYS.ID.asc())
                .offset(criteria.offset())
                .limit(criteria.limit())
                .fetch(this::toApiKey);
    }

    public long count(ListCriteria criteria) {
        return dsl.fetchCount(API_KEYS, apiKeyCondition(criteria));
    }

    public Optional<ApiKey> findById(Long id) {
        return dsl.select(
                        API_KEYS.ID,
                        API_KEYS.NAME,
                        API_KEYS.API_KEY,
                        API_KEYS.EXPIRE_DATE,
                        API_KEYS.CREATED_AT,
                        API_KEYS.UPDATED_AT,
                        API_KEYS.CREATED_BY)
                .from(API_KEYS)
                .where(API_KEYS.ID.eq(id))
                .fetchOptional(this::toApiKey);
    }

    public boolean existsByApiKey(String apiKey) {
        return dsl.fetchExists(
                dsl.selectFrom(API_KEYS).where(API_KEYS.API_KEY.eq(apiKey)));
    }

    public boolean existsByApiKeyExcludingId(String apiKey, Long id) {
        return dsl.fetchExists(
                dsl.selectFrom(API_KEYS)
                        .where(API_KEYS.API_KEY.eq(apiKey).and(API_KEYS.ID.ne(id))));
    }

    @Transactional
    public ApiKey save(String name, String apiKey, OffsetDateTime expireDate, String createdBy) {
        OffsetDateTime now = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.insertInto(API_KEYS)
                .set(API_KEYS.NAME, name)
                .set(API_KEYS.API_KEY, apiKey)
                .set(API_KEYS.EXPIRE_DATE, expireDate)
                .set(API_KEYS.CREATED_AT, now)
                .set(API_KEYS.UPDATED_AT, now)
                .set(API_KEYS.CREATED_BY, createdBy)
                .returningResult(
                        API_KEYS.ID,
                        API_KEYS.NAME,
                        API_KEYS.API_KEY,
                        API_KEYS.EXPIRE_DATE,
                        API_KEYS.CREATED_AT,
                        API_KEYS.UPDATED_AT,
                        API_KEYS.CREATED_BY)
                .fetchSingle(this::toApiKey);
    }

    @Transactional
    public Optional<ApiKey> update(
            Long id,
            String name,
            String apiKey,
            OffsetDateTime expireDate,
            String createdBy) {
        OffsetDateTime updatedAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.update(API_KEYS)
                .set(API_KEYS.NAME, name)
                .set(API_KEYS.API_KEY, apiKey)
                .set(API_KEYS.EXPIRE_DATE, expireDate)
                .set(API_KEYS.CREATED_BY, createdBy)
                .set(API_KEYS.UPDATED_AT, updatedAt)
                .where(API_KEYS.ID.eq(id))
                .returningResult(
                        API_KEYS.ID,
                        API_KEYS.NAME,
                        API_KEYS.API_KEY,
                        API_KEYS.EXPIRE_DATE,
                        API_KEYS.CREATED_AT,
                        API_KEYS.UPDATED_AT,
                        API_KEYS.CREATED_BY)
                .fetchOptional(this::toApiKey);
    }

    @Transactional
    public boolean deleteById(Long id) {
        return dsl.deleteFrom(API_KEYS).where(API_KEYS.ID.eq(id)).execute() > 0;
    }

    private Condition apiKeyCondition(ListCriteria criteria) {
        Condition condition = DSL.noCondition();
        if (criteria.name() != null) {
            String pattern = SignupRepository.containsPattern(criteria.name());
            condition = condition.and(DSL.lower(API_KEYS.NAME).like(pattern, '\\'));
        }
        if (criteria.createdFrom() != null) {
            condition = condition.and(API_KEYS.CREATED_AT.ge(criteria.createdFrom()));
        }
        if (criteria.createdTo() != null) {
            condition = condition.and(API_KEYS.CREATED_AT.lt(criteria.createdTo()));
        }
        return condition;
    }

    private ApiKey toApiKey(org.jooq.Record record) {
        return new ApiKey(
                record.get(API_KEYS.ID),
                record.get(API_KEYS.NAME),
                record.get(API_KEYS.API_KEY),
                toInstant(record.get(API_KEYS.EXPIRE_DATE)),
                toInstant(record.get(API_KEYS.CREATED_AT)),
                toInstant(record.get(API_KEYS.UPDATED_AT)),
                record.get(API_KEYS.CREATED_BY));
    }

    private static Instant toInstant(OffsetDateTime value) {
        return value == null ? null : value.toInstant();
    }
}
