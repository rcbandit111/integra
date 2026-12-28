package com.integra.service.domain;

import static com.integra.service.jooq.tables.Onboardings.ONBOARDINGS;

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
public class OnboardingRepository {

    private final DSLContext dsl;

    @Inject
    public OnboardingRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

    public List<Onboarding> findAll() {
        return dsl.select(
                        ONBOARDINGS.ID,
                        ONBOARDINGS.EMAIL,
                        ONBOARDINGS.FIRST_NAME,
                        ONBOARDINGS.LAST_NAME,
                        ONBOARDINGS.COMPANY,
                        ONBOARDINGS.REGISTRATION_NUMBER,
                        ONBOARDINGS.INDUSTRY,
                        ONBOARDINGS.COUNTRY,
                        ONBOARDINGS.CREATED_AT)
                .from(ONBOARDINGS)
                .orderBy(ONBOARDINGS.ID.asc())
                .fetch(this::toOnboarding);
    }

    public List<Onboarding> search(ListCriteria criteria) {
        return dsl.select(
                        ONBOARDINGS.ID,
                        ONBOARDINGS.EMAIL,
                        ONBOARDINGS.FIRST_NAME,
                        ONBOARDINGS.LAST_NAME,
                        ONBOARDINGS.COMPANY,
                        ONBOARDINGS.REGISTRATION_NUMBER,
                        ONBOARDINGS.INDUSTRY,
                        ONBOARDINGS.COUNTRY,
                        ONBOARDINGS.CREATED_AT)
                .from(ONBOARDINGS)
                .where(onboardingCondition(criteria))
                .orderBy(ONBOARDINGS.ID.asc())
                .offset(criteria.offset())
                .limit(criteria.limit())
                .fetch(this::toOnboarding);
    }

    public long count(ListCriteria criteria) {
        return dsl.fetchCount(ONBOARDINGS, onboardingCondition(criteria));
    }

    public Optional<Onboarding> findById(Long id) {
        return dsl.select(
                        ONBOARDINGS.ID,
                        ONBOARDINGS.EMAIL,
                        ONBOARDINGS.FIRST_NAME,
                        ONBOARDINGS.LAST_NAME,
                        ONBOARDINGS.COMPANY,
                        ONBOARDINGS.REGISTRATION_NUMBER,
                        ONBOARDINGS.INDUSTRY,
                        ONBOARDINGS.COUNTRY,
                        ONBOARDINGS.CREATED_AT)
                .from(ONBOARDINGS)
                .where(ONBOARDINGS.ID.eq(id))
                .fetchOptional(this::toOnboarding);
    }

    public String findPasswordHashById(Long id) {
        return dsl.select(ONBOARDINGS.PASSWORD_HASH)
                .from(ONBOARDINGS)
                .where(ONBOARDINGS.ID.eq(id))
                .fetchOne(ONBOARDINGS.PASSWORD_HASH);
    }

    public boolean existsByEmail(String email) {
        return dsl.fetchExists(
                dsl.selectFrom(ONBOARDINGS).where(ONBOARDINGS.EMAIL.eq(email)));
    }

    public boolean existsByEmailExcludingId(String email, Long id) {
        return dsl.fetchExists(
                dsl.selectFrom(ONBOARDINGS)
                        .where(ONBOARDINGS.EMAIL.eq(email).and(ONBOARDINGS.ID.ne(id))));
    }

    @Transactional
    public Onboarding save(
            String email,
            String passwordHash,
            String firstName,
            String lastName,
            String company,
            String registrationNumber,
            String industry,
            String country) {
        OffsetDateTime createdAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.insertInto(ONBOARDINGS)
                .set(ONBOARDINGS.EMAIL, email)
                .set(ONBOARDINGS.PASSWORD_HASH, passwordHash)
                .set(ONBOARDINGS.FIRST_NAME, firstName)
                .set(ONBOARDINGS.LAST_NAME, lastName)
                .set(ONBOARDINGS.COMPANY, company)
                .set(ONBOARDINGS.REGISTRATION_NUMBER, registrationNumber)
                .set(ONBOARDINGS.INDUSTRY, industry)
                .set(ONBOARDINGS.COUNTRY, country)
                .set(ONBOARDINGS.CREATED_AT, createdAt)
                .returningResult(
                        ONBOARDINGS.ID,
                        ONBOARDINGS.EMAIL,
                        ONBOARDINGS.FIRST_NAME,
                        ONBOARDINGS.LAST_NAME,
                        ONBOARDINGS.COMPANY,
                        ONBOARDINGS.REGISTRATION_NUMBER,
                        ONBOARDINGS.INDUSTRY,
                        ONBOARDINGS.COUNTRY,
                        ONBOARDINGS.CREATED_AT)
                .fetchSingle(this::toOnboarding);
    }

    @Transactional
    public Optional<Onboarding> update(
            Long id,
            String email,
            String passwordHash,
            String firstName,
            String lastName,
            String company,
            String registrationNumber,
            String industry,
            String country) {
        return dsl.update(ONBOARDINGS)
                .set(ONBOARDINGS.EMAIL, email)
                .set(ONBOARDINGS.PASSWORD_HASH, passwordHash)
                .set(ONBOARDINGS.FIRST_NAME, firstName)
                .set(ONBOARDINGS.LAST_NAME, lastName)
                .set(ONBOARDINGS.COMPANY, company)
                .set(ONBOARDINGS.REGISTRATION_NUMBER, registrationNumber)
                .set(ONBOARDINGS.INDUSTRY, industry)
                .set(ONBOARDINGS.COUNTRY, country)
                .where(ONBOARDINGS.ID.eq(id))
                .returningResult(
                        ONBOARDINGS.ID,
                        ONBOARDINGS.EMAIL,
                        ONBOARDINGS.FIRST_NAME,
                        ONBOARDINGS.LAST_NAME,
                        ONBOARDINGS.COMPANY,
                        ONBOARDINGS.REGISTRATION_NUMBER,
                        ONBOARDINGS.INDUSTRY,
                        ONBOARDINGS.COUNTRY,
                        ONBOARDINGS.CREATED_AT)
                .fetchOptional(this::toOnboarding);
    }

    @Transactional
    public boolean deleteById(Long id) {
        return dsl.deleteFrom(ONBOARDINGS).where(ONBOARDINGS.ID.eq(id)).execute() > 0;
    }

    private Condition onboardingCondition(ListCriteria criteria) {
        Condition condition = DSL.noCondition();
        if (criteria.name() != null) {
            String pattern = SignupRepository.containsPattern(criteria.name());
            condition = condition.and(
                    DSL.lower(ONBOARDINGS.FIRST_NAME).like(pattern, '\\')
                            .or(DSL.lower(ONBOARDINGS.LAST_NAME).like(pattern, '\\'))
                            .or(DSL.lower(DSL.concat(ONBOARDINGS.FIRST_NAME, DSL.inline(" "), ONBOARDINGS.LAST_NAME))
                                    .like(pattern, '\\'))
                            .or(DSL.lower(ONBOARDINGS.COMPANY).like(pattern, '\\')));
        }
        if (criteria.createdFrom() != null) {
            condition = condition.and(ONBOARDINGS.CREATED_AT.ge(criteria.createdFrom()));
        }
        if (criteria.createdTo() != null) {
            condition = condition.and(ONBOARDINGS.CREATED_AT.lt(criteria.createdTo()));
        }
        return condition;
    }

    private Onboarding toOnboarding(org.jooq.Record record) {
        return new Onboarding(
                record.get(ONBOARDINGS.ID),
                record.get(ONBOARDINGS.EMAIL),
                record.get(ONBOARDINGS.FIRST_NAME),
                record.get(ONBOARDINGS.LAST_NAME),
                record.get(ONBOARDINGS.COMPANY),
                record.get(ONBOARDINGS.REGISTRATION_NUMBER),
                record.get(ONBOARDINGS.INDUSTRY),
                record.get(ONBOARDINGS.COUNTRY),
                toInstant(record.get(ONBOARDINGS.CREATED_AT)));
    }

    private static Instant toInstant(OffsetDateTime value) {
        return value == null ? null : value.toInstant();
    }
}
