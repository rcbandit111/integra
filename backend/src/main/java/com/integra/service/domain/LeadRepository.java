package com.integra.service.domain;

import static com.integra.service.jooq.tables.Leads.LEADS;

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
public class LeadRepository {

    private final DSLContext dsl;

    @Inject
    public LeadRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

    public List<Lead> findAll() {
        return dsl.select(
                        LEADS.ID,
                        LEADS.EMAIL,
                        LEADS.FIRST_NAME,
                        LEADS.LAST_NAME,
                        LEADS.COMPANY,
                        LEADS.REGISTRATION_NUMBER,
                        LEADS.INDUSTRY,
                        LEADS.COUNTRY,
                        LEADS.CREATED_AT)
                .from(LEADS)
                .orderBy(LEADS.ID.asc())
                .fetch(this::toLead);
    }

    public List<Lead> search(ListCriteria criteria) {
        return dsl.select(
                        LEADS.ID,
                        LEADS.EMAIL,
                        LEADS.FIRST_NAME,
                        LEADS.LAST_NAME,
                        LEADS.COMPANY,
                        LEADS.REGISTRATION_NUMBER,
                        LEADS.INDUSTRY,
                        LEADS.COUNTRY,
                        LEADS.CREATED_AT)
                .from(LEADS)
                .where(leadCondition(criteria))
                .orderBy(LEADS.ID.asc())
                .offset(criteria.offset())
                .limit(criteria.limit())
                .fetch(this::toLead);
    }

    public long count(ListCriteria criteria) {
        return dsl.fetchCount(LEADS, leadCondition(criteria));
    }

    public Optional<Lead> findById(Long id) {
        return dsl.select(
                        LEADS.ID,
                        LEADS.EMAIL,
                        LEADS.FIRST_NAME,
                        LEADS.LAST_NAME,
                        LEADS.COMPANY,
                        LEADS.REGISTRATION_NUMBER,
                        LEADS.INDUSTRY,
                        LEADS.COUNTRY,
                        LEADS.CREATED_AT)
                .from(LEADS)
                .where(LEADS.ID.eq(id))
                .fetchOptional(this::toLead);
    }

    public String findPasswordHashById(Long id) {
        return dsl.select(LEADS.PASSWORD_HASH)
                .from(LEADS)
                .where(LEADS.ID.eq(id))
                .fetchOne(LEADS.PASSWORD_HASH);
    }

    public boolean existsByEmail(String email) {
        return dsl.fetchExists(
                dsl.selectFrom(LEADS).where(LEADS.EMAIL.eq(email)));
    }

    public boolean existsByEmailExcludingId(String email, Long id) {
        return dsl.fetchExists(
                dsl.selectFrom(LEADS)
                        .where(LEADS.EMAIL.eq(email).and(LEADS.ID.ne(id))));
    }

    @Transactional
    public Lead save(
            String email,
            String passwordHash,
            String firstName,
            String lastName,
            String company,
            String registrationNumber,
            String industry,
            String country) {
        OffsetDateTime createdAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.insertInto(LEADS)
                .set(LEADS.EMAIL, email)
                .set(LEADS.PASSWORD_HASH, passwordHash)
                .set(LEADS.FIRST_NAME, firstName)
                .set(LEADS.LAST_NAME, lastName)
                .set(LEADS.COMPANY, company)
                .set(LEADS.REGISTRATION_NUMBER, registrationNumber)
                .set(LEADS.INDUSTRY, industry)
                .set(LEADS.COUNTRY, country)
                .set(LEADS.CREATED_AT, createdAt)
                .returningResult(
                        LEADS.ID,
                        LEADS.EMAIL,
                        LEADS.FIRST_NAME,
                        LEADS.LAST_NAME,
                        LEADS.COMPANY,
                        LEADS.REGISTRATION_NUMBER,
                        LEADS.INDUSTRY,
                        LEADS.COUNTRY,
                        LEADS.CREATED_AT)
                .fetchSingle(this::toLead);
    }

    @Transactional
    public Optional<Lead> update(
            Long id,
            String email,
            String passwordHash,
            String firstName,
            String lastName,
            String company,
            String registrationNumber,
            String industry,
            String country) {
        return dsl.update(LEADS)
                .set(LEADS.EMAIL, email)
                .set(LEADS.PASSWORD_HASH, passwordHash)
                .set(LEADS.FIRST_NAME, firstName)
                .set(LEADS.LAST_NAME, lastName)
                .set(LEADS.COMPANY, company)
                .set(LEADS.REGISTRATION_NUMBER, registrationNumber)
                .set(LEADS.INDUSTRY, industry)
                .set(LEADS.COUNTRY, country)
                .where(LEADS.ID.eq(id))
                .returningResult(
                        LEADS.ID,
                        LEADS.EMAIL,
                        LEADS.FIRST_NAME,
                        LEADS.LAST_NAME,
                        LEADS.COMPANY,
                        LEADS.REGISTRATION_NUMBER,
                        LEADS.INDUSTRY,
                        LEADS.COUNTRY,
                        LEADS.CREATED_AT)
                .fetchOptional(this::toLead);
    }

    @Transactional
    public boolean deleteById(Long id) {
        return dsl.deleteFrom(LEADS).where(LEADS.ID.eq(id)).execute() > 0;
    }

    private Condition leadCondition(ListCriteria criteria) {
        Condition condition = DSL.noCondition();
        if (criteria.name() != null) {
            String pattern = SignupRepository.containsPattern(criteria.name());
            condition = condition.and(
                    DSL.lower(LEADS.FIRST_NAME).like(pattern, '\\')
                            .or(DSL.lower(LEADS.LAST_NAME).like(pattern, '\\'))
                            .or(DSL.lower(DSL.concat(LEADS.FIRST_NAME, DSL.inline(" "), LEADS.LAST_NAME))
                                    .like(pattern, '\\'))
                            .or(DSL.lower(LEADS.COMPANY).like(pattern, '\\')));
        }
        if (criteria.createdFrom() != null) {
            condition = condition.and(LEADS.CREATED_AT.ge(criteria.createdFrom()));
        }
        if (criteria.createdTo() != null) {
            condition = condition.and(LEADS.CREATED_AT.lt(criteria.createdTo()));
        }
        return condition;
    }

    private Lead toLead(org.jooq.Record record) {
        return new Lead(
                record.get(LEADS.ID),
                record.get(LEADS.EMAIL),
                record.get(LEADS.FIRST_NAME),
                record.get(LEADS.LAST_NAME),
                record.get(LEADS.COMPANY),
                record.get(LEADS.REGISTRATION_NUMBER),
                record.get(LEADS.INDUSTRY),
                record.get(LEADS.COUNTRY),
                toInstant(record.get(LEADS.CREATED_AT)));
    }

    private static Instant toInstant(OffsetDateTime value) {
        return value == null ? null : value.toInstant();
    }
}
