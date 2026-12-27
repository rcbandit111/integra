package com.integra.service.domain;

import static com.integra.service.jooq.tables.Notes.NOTES;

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
public class NoteRepository {

    private final DSLContext dsl;

    @Inject
    public NoteRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

    public List<Note> findAll() {
        return dsl.selectFrom(NOTES)
                .orderBy(NOTES.ID.asc())
                .fetch(this::toNote);
    }

    public List<Note> search(
            ListCriteria criteria,
            String resourceType,
            Long resourceId,
            Boolean archived) {
        return dsl.selectFrom(NOTES)
                .where(noteCondition(criteria, resourceType, resourceId, archived))
                .orderBy(NOTES.ID.asc())
                .offset(criteria.offset())
                .limit(criteria.limit())
                .fetch(this::toNote);
    }

    public long count(
            ListCriteria criteria,
            String resourceType,
            Long resourceId,
            Boolean archived) {
        return dsl.fetchCount(NOTES, noteCondition(criteria, resourceType, resourceId, archived));
    }

    public Optional<Note> findById(Long id) {
        return dsl.selectFrom(NOTES)
                .where(NOTES.ID.eq(id))
                .fetchOptional(this::toNote);
    }

    @Transactional
    public Note save(
            String name,
            String content,
            String createdBy,
            String resourceType,
            Long resourceId) {
        OffsetDateTime now = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.insertInto(NOTES)
                .set(NOTES.NAME, name)
                .set(NOTES.CONTENT, content)
                .set(NOTES.CREATED_AT, now)
                .set(NOTES.UPDATED_AT, now)
                .set(NOTES.CREATED_BY, createdBy)
                .set(NOTES.RESOURCE_TYPE, resourceType)
                .set(NOTES.RESOURCE_ID, resourceId)
                .set(NOTES.ARCHIVED, false)
                .returningResult(
                        NOTES.ID,
                        NOTES.NAME,
                        NOTES.CONTENT,
                        NOTES.CREATED_AT,
                        NOTES.UPDATED_AT,
                        NOTES.CREATED_BY,
                        NOTES.RESOURCE_TYPE,
                        NOTES.RESOURCE_ID,
                        NOTES.ARCHIVED)
                .fetchSingle(this::toNote);
    }

    @Transactional
    public Optional<Note> update(Long id, String name, String content, String createdBy) {
        OffsetDateTime updatedAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.update(NOTES)
                .set(NOTES.NAME, name)
                .set(NOTES.CONTENT, content)
                .set(NOTES.CREATED_BY, createdBy)
                .set(NOTES.UPDATED_AT, updatedAt)
                .where(NOTES.ID.eq(id))
                .returningResult(
                        NOTES.ID,
                        NOTES.NAME,
                        NOTES.CONTENT,
                        NOTES.CREATED_AT,
                        NOTES.UPDATED_AT,
                        NOTES.CREATED_BY,
                        NOTES.RESOURCE_TYPE,
                        NOTES.RESOURCE_ID,
                        NOTES.ARCHIVED)
                .fetchOptional(this::toNote);
    }

    @Transactional
    public Optional<Note> setArchived(Long id, boolean archived) {
        OffsetDateTime updatedAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.update(NOTES)
                .set(NOTES.ARCHIVED, archived)
                .set(NOTES.UPDATED_AT, updatedAt)
                .where(NOTES.ID.eq(id))
                .returningResult(
                        NOTES.ID,
                        NOTES.NAME,
                        NOTES.CONTENT,
                        NOTES.CREATED_AT,
                        NOTES.UPDATED_AT,
                        NOTES.CREATED_BY,
                        NOTES.RESOURCE_TYPE,
                        NOTES.RESOURCE_ID,
                        NOTES.ARCHIVED)
                .fetchOptional(this::toNote);
    }

    @Transactional
    public boolean deleteById(Long id) {
        return dsl.deleteFrom(NOTES).where(NOTES.ID.eq(id)).execute() > 0;
    }

    private Condition noteCondition(
            ListCriteria criteria,
            String resourceType,
            Long resourceId,
            Boolean archived) {
        Condition condition = DSL.noCondition();
        if (criteria.name() != null) {
            String pattern = SignupRepository.containsPattern(criteria.name());
            condition = condition.and(DSL.lower(NOTES.NAME).like(pattern, '\\'));
        }
        if (criteria.createdFrom() != null) {
            condition = condition.and(NOTES.CREATED_AT.ge(criteria.createdFrom()));
        }
        if (criteria.createdTo() != null) {
            condition = condition.and(NOTES.CREATED_AT.lt(criteria.createdTo()));
        }
        if (resourceType != null) {
            condition = condition.and(NOTES.RESOURCE_TYPE.eq(resourceType));
        }
        if (resourceId != null) {
            condition = condition.and(NOTES.RESOURCE_ID.eq(resourceId));
        }
        if (archived != null) {
            condition = condition.and(NOTES.ARCHIVED.eq(archived));
        }
        return condition;
    }

    private Note toNote(org.jooq.Record record) {
        Boolean archived = record.get(NOTES.ARCHIVED);
        return new Note(
                record.get(NOTES.ID),
                record.get(NOTES.NAME),
                record.get(NOTES.CONTENT),
                toInstant(record.get(NOTES.CREATED_AT)),
                toInstant(record.get(NOTES.UPDATED_AT)),
                record.get(NOTES.CREATED_BY),
                record.get(NOTES.RESOURCE_TYPE),
                record.get(NOTES.RESOURCE_ID),
                archived != null && archived);
    }

    private static Instant toInstant(OffsetDateTime value) {
        return value == null ? null : value.toInstant();
    }
}
