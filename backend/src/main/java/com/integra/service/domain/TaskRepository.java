package com.integra.service.domain;

import static com.integra.service.jooq.tables.Tasks.TASKS;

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
public class TaskRepository {

    private final DSLContext dsl;

    @Inject
    public TaskRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

    public List<Task> findAll() {
        return dsl.selectFrom(TASKS)
                .orderBy(TASKS.ID.asc())
                .fetch(this::toTask);
    }

    public List<Task> search(
            ListCriteria criteria,
            String resourceType,
            Long resourceId,
            Boolean archived) {
        return dsl.selectFrom(TASKS)
                .where(taskCondition(criteria, resourceType, resourceId, archived))
                .orderBy(TASKS.ID.asc())
                .offset(criteria.offset())
                .limit(criteria.limit())
                .fetch(this::toTask);
    }

    public long count(
            ListCriteria criteria,
            String resourceType,
            Long resourceId,
            Boolean archived) {
        return dsl.fetchCount(TASKS, taskCondition(criteria, resourceType, resourceId, archived));
    }

    public Optional<Task> findById(Long id) {
        return dsl.selectFrom(TASKS)
                .where(TASKS.ID.eq(id))
                .fetchOptional(this::toTask);
    }

    @Transactional
    public Task save(
            String name,
            String content,
            String createdBy,
            String resourceType,
            Long resourceId) {
        OffsetDateTime now = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.insertInto(TASKS)
                .set(TASKS.NAME, name)
                .set(TASKS.CONTENT, content)
                .set(TASKS.CREATED_AT, now)
                .set(TASKS.UPDATED_AT, now)
                .set(TASKS.CREATED_BY, createdBy)
                .set(TASKS.RESOURCE_TYPE, resourceType)
                .set(TASKS.RESOURCE_ID, resourceId)
                .set(TASKS.ARCHIVED, false)
                .returningResult(
                        TASKS.ID,
                        TASKS.NAME,
                        TASKS.CONTENT,
                        TASKS.CREATED_AT,
                        TASKS.UPDATED_AT,
                        TASKS.CREATED_BY,
                        TASKS.RESOURCE_TYPE,
                        TASKS.RESOURCE_ID,
                        TASKS.ARCHIVED)
                .fetchSingle(this::toTask);
    }

    @Transactional
    public Optional<Task> update(Long id, String name, String content, String createdBy) {
        OffsetDateTime updatedAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.update(TASKS)
                .set(TASKS.NAME, name)
                .set(TASKS.CONTENT, content)
                .set(TASKS.CREATED_BY, createdBy)
                .set(TASKS.UPDATED_AT, updatedAt)
                .where(TASKS.ID.eq(id))
                .returningResult(
                        TASKS.ID,
                        TASKS.NAME,
                        TASKS.CONTENT,
                        TASKS.CREATED_AT,
                        TASKS.UPDATED_AT,
                        TASKS.CREATED_BY,
                        TASKS.RESOURCE_TYPE,
                        TASKS.RESOURCE_ID,
                        TASKS.ARCHIVED)
                .fetchOptional(this::toTask);
    }

    @Transactional
    public Optional<Task> setArchived(Long id, boolean archived) {
        OffsetDateTime updatedAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.update(TASKS)
                .set(TASKS.ARCHIVED, archived)
                .set(TASKS.UPDATED_AT, updatedAt)
                .where(TASKS.ID.eq(id))
                .returningResult(
                        TASKS.ID,
                        TASKS.NAME,
                        TASKS.CONTENT,
                        TASKS.CREATED_AT,
                        TASKS.UPDATED_AT,
                        TASKS.CREATED_BY,
                        TASKS.RESOURCE_TYPE,
                        TASKS.RESOURCE_ID,
                        TASKS.ARCHIVED)
                .fetchOptional(this::toTask);
    }

    @Transactional
    public boolean deleteById(Long id) {
        return dsl.deleteFrom(TASKS).where(TASKS.ID.eq(id)).execute() > 0;
    }

    private Condition taskCondition(
            ListCriteria criteria,
            String resourceType,
            Long resourceId,
            Boolean archived) {
        Condition condition = DSL.noCondition();
        if (criteria.name() != null) {
            String pattern = SignupRepository.containsPattern(criteria.name());
            condition = condition.and(DSL.lower(TASKS.NAME).like(pattern, '\\'));
        }
        if (criteria.createdFrom() != null) {
            condition = condition.and(TASKS.CREATED_AT.ge(criteria.createdFrom()));
        }
        if (criteria.createdTo() != null) {
            condition = condition.and(TASKS.CREATED_AT.lt(criteria.createdTo()));
        }
        if (resourceType != null) {
            condition = condition.and(TASKS.RESOURCE_TYPE.eq(resourceType));
        }
        if (resourceId != null) {
            condition = condition.and(TASKS.RESOURCE_ID.eq(resourceId));
        }
        if (archived != null) {
            condition = condition.and(TASKS.ARCHIVED.eq(archived));
        }
        return condition;
    }

    private Task toTask(org.jooq.Record record) {
        Boolean archived = record.get(TASKS.ARCHIVED);
        return new Task(
                record.get(TASKS.ID),
                record.get(TASKS.NAME),
                record.get(TASKS.CONTENT),
                toInstant(record.get(TASKS.CREATED_AT)),
                toInstant(record.get(TASKS.UPDATED_AT)),
                record.get(TASKS.CREATED_BY),
                record.get(TASKS.RESOURCE_TYPE),
                record.get(TASKS.RESOURCE_ID),
                archived != null && archived);
    }

    private static Instant toInstant(OffsetDateTime value) {
        return value == null ? null : value.toInstant();
    }
}
