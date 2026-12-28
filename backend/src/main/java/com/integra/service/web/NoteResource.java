package com.integra.service.web;

import com.integra.service.domain.ApiKeyRepository;
import com.integra.service.domain.ClientRepository;
import com.integra.service.domain.LeadRepository;
import com.integra.service.domain.OnboardingRepository;
import com.integra.service.domain.Note;
import com.integra.service.domain.NoteRepository;
import com.integra.service.domain.NoteStatus;
import com.integra.service.domain.PartnershipRequestRepository;
import com.integra.service.domain.SalesRequestRepository;
import com.integra.service.domain.SignupRepository;
import io.quarkus.security.Authenticated;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Authenticated
@Path("/web/notes")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class NoteResource {

    private static final String DEFAULT_CREATED_BY = "Integra";

    private final NoteRepository noteRepository;
    private final SignupRepository signupRepository;
    private final LeadRepository leadRepository;
    private final ClientRepository clientRepository;
    private final OnboardingRepository onboardingRepository;
    private final SalesRequestRepository salesRequestRepository;
    private final PartnershipRequestRepository partnershipRequestRepository;
    private final ApiKeyRepository apiKeyRepository;

    @Inject
    public NoteResource(
            NoteRepository noteRepository,
            SignupRepository signupRepository,
            LeadRepository leadRepository,
            ClientRepository clientRepository,
            OnboardingRepository onboardingRepository,
            SalesRequestRepository salesRequestRepository,
            PartnershipRequestRepository partnershipRequestRepository,
            ApiKeyRepository apiKeyRepository) {
        this.noteRepository = noteRepository;
        this.signupRepository = signupRepository;
        this.leadRepository = leadRepository;
        this.clientRepository = clientRepository;
        this.onboardingRepository = onboardingRepository;
        this.salesRequestRepository = salesRequestRepository;
        this.partnershipRequestRepository = partnershipRequestRepository;
        this.apiKeyRepository = apiKeyRepository;
    }

    @GET
    public PageResponse<Note> list(
            @QueryParam("name") String name,
            @QueryParam("created_at") String createdAt,
            @QueryParam("offset") Integer offset,
            @QueryParam("limit") Integer limit,
            @QueryParam("resource_type") String resourceType,
            @QueryParam("resource_id") Long resourceId,
            @QueryParam("status") String status) {
        var criteria = ListQuery.parse(name, createdAt, offset, limit);
        String resolvedType = resolveListResourceType(resourceType, resourceId);
        NoteStatus resolvedStatus = resolveListStatus(status);
        return new PageResponse<>(
                noteRepository.search(criteria, resolvedType, resourceId, resolvedStatus),
                noteRepository.count(criteria, resolvedType, resourceId, resolvedStatus),
                criteria.offset(),
                criteria.limit());
    }

    @GET
    @Path("/{id}")
    public Note get(@PathParam("id") Long id) {
        return noteRepository.findById(id)
                .orElseThrow(NotFoundException::new);
    }

    @POST
    public Response create(NoteCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.name(), "name");
        requireNonBlank(body.content(), "content");
        if (body.resourceId() == null) {
            throw new IllegalArgumentException("resourceId is required");
        }

        String resourceType = NoteResourceType.parse(body.resourceType());
        requireParent(resourceType, body.resourceId());

        Note created = noteRepository.save(
                body.name().trim(),
                body.content().trim(),
                createdByOrDefault(body.createdBy()),
                resourceType,
                body.resourceId());
        return Response.status(Response.Status.CREATED).entity(created).build();
    }

    @PUT
    @Path("/{id}")
    public Note update(@PathParam("id") Long id, NoteCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.name(), "name");
        requireNonBlank(body.content(), "content");

        return noteRepository.update(
                        id,
                        body.name().trim(),
                        body.content().trim(),
                        createdByOrDefault(body.createdBy()))
                .orElseThrow(NotFoundException::new);
    }

    @PUT
    @Path("/{id}/status")
    public Note setStatus(@PathParam("id") Long id, NoteStatusRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        NoteStatus status = NoteStatus.parse(body.status());
        return noteRepository.setStatus(id, status)
                .orElseThrow(NotFoundException::new);
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        if (!noteRepository.deleteById(id)) {
            throw new NotFoundException();
        }
        return Response.noContent().build();
    }

    private String resolveListResourceType(String resourceType, Long resourceId) {
        boolean hasType = resourceType != null && !resourceType.isBlank();
        boolean hasId = resourceId != null;
        if (hasType != hasId) {
            throw new IllegalArgumentException("resource_type and resource_id must be provided together");
        }
        return hasType ? NoteResourceType.parse(resourceType) : null;
    }

    private static NoteStatus resolveListStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        return NoteStatus.parse(status);
    }

    private void requireParent(String resourceType, Long resourceId) {
        boolean exists = switch (resourceType) {
            case NoteResourceType.SIGNUP -> signupRepository.findById(resourceId).isPresent();
            case NoteResourceType.LEAD -> leadRepository.findById(resourceId).isPresent();
            case NoteResourceType.CLIENT -> clientRepository.findById(resourceId).isPresent();
            case NoteResourceType.ONBOARDING -> onboardingRepository.findById(resourceId).isPresent();
            case NoteResourceType.SALES_REQUEST -> salesRequestRepository.findById(resourceId).isPresent();
            case NoteResourceType.PARTNERSHIP_REQUEST ->
                    partnershipRequestRepository.findById(resourceId).isPresent();
            case NoteResourceType.API_KEY -> apiKeyRepository.findById(resourceId).isPresent();
            default -> false;
        };
        if (!exists) {
            throw new NotFoundException();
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
}
