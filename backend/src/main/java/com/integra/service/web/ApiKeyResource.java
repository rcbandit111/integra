package com.integra.service.web;

import com.integra.service.domain.ApiKey;
import com.integra.service.domain.ApiKeyRepository;
import io.quarkus.security.Authenticated;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.security.SecureRandom;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.HexFormat;

@Authenticated
@Path("/web/api-keys")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ApiKeyResource {

    private static final String DEFAULT_CREATED_BY = "Integra";
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final ApiKeyRepository apiKeyRepository;

    @Inject
    public ApiKeyResource(ApiKeyRepository apiKeyRepository) {
        this.apiKeyRepository = apiKeyRepository;
    }

    @GET
    public PageResponse<ApiKey> list(
            @QueryParam("name") String name,
            @QueryParam("created_at") String createdAt,
            @QueryParam("offset") Integer offset,
            @QueryParam("limit") Integer limit) {
        var criteria = ListQuery.parse(name, createdAt, offset, limit);
        return new PageResponse<>(
                apiKeyRepository.search(criteria),
                apiKeyRepository.count(criteria),
                criteria.offset(),
                criteria.limit());
    }

    @GET
    @Path("/{id}")
    public ApiKey get(@PathParam("id") Long id) {
        return apiKeyRepository.findById(id)
                .orElseThrow(NotFoundException::new);
    }

    @POST
    public Response create(ApiKeyCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.name(), "name");

        String apiKey = blankToNull(body.apiKey());
        if (apiKey == null) {
            apiKey = generateApiKey();
        }
        if (apiKeyRepository.existsByApiKey(apiKey)) {
            throw new IllegalArgumentException("apiKey is already registered");
        }

        ApiKey created = apiKeyRepository.save(
                body.name().trim(),
                apiKey,
                parseExpireDate(body.expireDate()),
                createdByOrDefault(body.createdBy()));
        return Response.status(Response.Status.CREATED).entity(created).build();
    }

    @PUT
    @Path("/{id}")
    public ApiKey update(@PathParam("id") Long id, ApiKeyCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.name(), "name");

        ApiKey existing = apiKeyRepository.findById(id)
                .orElseThrow(NotFoundException::new);

        String apiKey = blankToNull(body.apiKey());
        if (apiKey == null) {
            apiKey = existing.apiKey();
        } else if (apiKeyRepository.existsByApiKeyExcludingId(apiKey, id)) {
            throw new IllegalArgumentException("apiKey is already registered");
        }

        return apiKeyRepository.update(
                        id,
                        body.name().trim(),
                        apiKey,
                        parseExpireDate(body.expireDate()),
                        createdByOrDefault(body.createdBy()))
                .orElseThrow(NotFoundException::new);
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        if (!apiKeyRepository.deleteById(id)) {
            throw new NotFoundException();
        }
        return Response.noContent().build();
    }

    private static String generateApiKey() {
        byte[] bytes = new byte[24];
        SECURE_RANDOM.nextBytes(bytes);
        return "ig_" + HexFormat.of().formatHex(bytes);
    }

    static OffsetDateTime parseExpireDate(String expireDate) {
        if (expireDate == null || expireDate.isBlank()) {
            return null;
        }

        String value = expireDate.trim();
        try {
            if (value.length() == 10) {
                return LocalDate.parse(value).atTime(23, 59, 59).atOffset(ZoneOffset.UTC);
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
            return instant.atOffset(ZoneOffset.UTC);
        } catch (DateTimeException exception) {
            throw new IllegalArgumentException(
                    "expireDate must be a date (YYYY-MM-DD) or ISO-8601 timestamp");
        }
    }

    private static String createdByOrDefault(String createdBy) {
        if (createdBy == null || createdBy.isBlank()) {
            return DEFAULT_CREATED_BY;
        }
        return createdBy.trim();
    }

    private static void requireNonBlank(String value, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(field + " is required");
        }
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
