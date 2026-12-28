package com.integra.service.domain;

import static com.integra.service.jooq.tables.Clients.CLIENTS;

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
public class ClientRepository {

    private final DSLContext dsl;

    @Inject
    public ClientRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

    public List<Client> findAll() {
        return dsl.select(
                        CLIENTS.ID,
                        CLIENTS.EMAIL,
                        CLIENTS.FIRST_NAME,
                        CLIENTS.LAST_NAME,
                        CLIENTS.COMPANY,
                        CLIENTS.REGISTRATION_NUMBER,
                        CLIENTS.INDUSTRY,
                        CLIENTS.COUNTRY,
                        CLIENTS.CREATED_AT)
                .from(CLIENTS)
                .orderBy(CLIENTS.ID.asc())
                .fetch(this::toClient);
    }

    public List<Client> search(ListCriteria criteria) {
        return dsl.select(
                        CLIENTS.ID,
                        CLIENTS.EMAIL,
                        CLIENTS.FIRST_NAME,
                        CLIENTS.LAST_NAME,
                        CLIENTS.COMPANY,
                        CLIENTS.REGISTRATION_NUMBER,
                        CLIENTS.INDUSTRY,
                        CLIENTS.COUNTRY,
                        CLIENTS.CREATED_AT)
                .from(CLIENTS)
                .where(clientCondition(criteria))
                .orderBy(CLIENTS.ID.asc())
                .offset(criteria.offset())
                .limit(criteria.limit())
                .fetch(this::toClient);
    }

    public long count(ListCriteria criteria) {
        return dsl.fetchCount(CLIENTS, clientCondition(criteria));
    }

    public Optional<Client> findById(Long id) {
        return dsl.select(
                        CLIENTS.ID,
                        CLIENTS.EMAIL,
                        CLIENTS.FIRST_NAME,
                        CLIENTS.LAST_NAME,
                        CLIENTS.COMPANY,
                        CLIENTS.REGISTRATION_NUMBER,
                        CLIENTS.INDUSTRY,
                        CLIENTS.COUNTRY,
                        CLIENTS.CREATED_AT)
                .from(CLIENTS)
                .where(CLIENTS.ID.eq(id))
                .fetchOptional(this::toClient);
    }

    public String findPasswordHashById(Long id) {
        return dsl.select(CLIENTS.PASSWORD_HASH)
                .from(CLIENTS)
                .where(CLIENTS.ID.eq(id))
                .fetchOne(CLIENTS.PASSWORD_HASH);
    }

    public boolean existsByEmail(String email) {
        return dsl.fetchExists(
                dsl.selectFrom(CLIENTS).where(CLIENTS.EMAIL.eq(email)));
    }

    public boolean existsByEmailExcludingId(String email, Long id) {
        return dsl.fetchExists(
                dsl.selectFrom(CLIENTS)
                        .where(CLIENTS.EMAIL.eq(email).and(CLIENTS.ID.ne(id))));
    }

    @Transactional
    public Client save(
            String email,
            String passwordHash,
            String firstName,
            String lastName,
            String company,
            String registrationNumber,
            String industry,
            String country) {
        OffsetDateTime createdAt = Instant.now().atOffset(ZoneOffset.UTC);
        return dsl.insertInto(CLIENTS)
                .set(CLIENTS.EMAIL, email)
                .set(CLIENTS.PASSWORD_HASH, passwordHash)
                .set(CLIENTS.FIRST_NAME, firstName)
                .set(CLIENTS.LAST_NAME, lastName)
                .set(CLIENTS.COMPANY, company)
                .set(CLIENTS.REGISTRATION_NUMBER, registrationNumber)
                .set(CLIENTS.INDUSTRY, industry)
                .set(CLIENTS.COUNTRY, country)
                .set(CLIENTS.CREATED_AT, createdAt)
                .returningResult(
                        CLIENTS.ID,
                        CLIENTS.EMAIL,
                        CLIENTS.FIRST_NAME,
                        CLIENTS.LAST_NAME,
                        CLIENTS.COMPANY,
                        CLIENTS.REGISTRATION_NUMBER,
                        CLIENTS.INDUSTRY,
                        CLIENTS.COUNTRY,
                        CLIENTS.CREATED_AT)
                .fetchSingle(this::toClient);
    }

    @Transactional
    public Optional<Client> update(
            Long id,
            String email,
            String passwordHash,
            String firstName,
            String lastName,
            String company,
            String registrationNumber,
            String industry,
            String country) {
        return dsl.update(CLIENTS)
                .set(CLIENTS.EMAIL, email)
                .set(CLIENTS.PASSWORD_HASH, passwordHash)
                .set(CLIENTS.FIRST_NAME, firstName)
                .set(CLIENTS.LAST_NAME, lastName)
                .set(CLIENTS.COMPANY, company)
                .set(CLIENTS.REGISTRATION_NUMBER, registrationNumber)
                .set(CLIENTS.INDUSTRY, industry)
                .set(CLIENTS.COUNTRY, country)
                .where(CLIENTS.ID.eq(id))
                .returningResult(
                        CLIENTS.ID,
                        CLIENTS.EMAIL,
                        CLIENTS.FIRST_NAME,
                        CLIENTS.LAST_NAME,
                        CLIENTS.COMPANY,
                        CLIENTS.REGISTRATION_NUMBER,
                        CLIENTS.INDUSTRY,
                        CLIENTS.COUNTRY,
                        CLIENTS.CREATED_AT)
                .fetchOptional(this::toClient);
    }

    @Transactional
    public boolean deleteById(Long id) {
        return dsl.deleteFrom(CLIENTS).where(CLIENTS.ID.eq(id)).execute() > 0;
    }

    private Condition clientCondition(ListCriteria criteria) {
        Condition condition = DSL.noCondition();
        if (criteria.name() != null) {
            String pattern = SignupRepository.containsPattern(criteria.name());
            condition = condition.and(
                    DSL.lower(CLIENTS.FIRST_NAME).like(pattern, '\\')
                            .or(DSL.lower(CLIENTS.LAST_NAME).like(pattern, '\\'))
                            .or(DSL.lower(DSL.concat(CLIENTS.FIRST_NAME, DSL.inline(" "), CLIENTS.LAST_NAME))
                                    .like(pattern, '\\'))
                            .or(DSL.lower(CLIENTS.COMPANY).like(pattern, '\\')));
        }
        if (criteria.createdFrom() != null) {
            condition = condition.and(CLIENTS.CREATED_AT.ge(criteria.createdFrom()));
        }
        if (criteria.createdTo() != null) {
            condition = condition.and(CLIENTS.CREATED_AT.lt(criteria.createdTo()));
        }
        return condition;
    }

    private Client toClient(org.jooq.Record record) {
        return new Client(
                record.get(CLIENTS.ID),
                record.get(CLIENTS.EMAIL),
                record.get(CLIENTS.FIRST_NAME),
                record.get(CLIENTS.LAST_NAME),
                record.get(CLIENTS.COMPANY),
                record.get(CLIENTS.REGISTRATION_NUMBER),
                record.get(CLIENTS.INDUSTRY),
                record.get(CLIENTS.COUNTRY),
                toInstant(record.get(CLIENTS.CREATED_AT)));
    }

    private static Instant toInstant(OffsetDateTime value) {
        return value == null ? null : value.toInstant();
    }
}
