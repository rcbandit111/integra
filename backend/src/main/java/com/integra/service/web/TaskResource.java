package com.integra.service.web;

import com.integra.service.domain.ApiKeyRepository;
import com.integra.service.domain.LeadRepository;
import com.integra.service.domain.PartnershipRequestRepository;
import com.integra.service.domain.SalesRequestRepository;
import com.integra.service.domain.SignupRepository;
import com.integra.service.domain.Task;
import com.integra.service.domain.TaskRepository;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/web/tasks")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class TaskResource {

    private static final String DEFAULT_CREATED_BY = "Integra";

    private final TaskRepository taskRepository;
    private final SignupRepository signupRepository;
    private final LeadRepository leadRepository;
    private final SalesRequestRepository salesRequestRepository;
    private final PartnershipRequestRepository partnershipRequestRepository;
    private final ApiKeyRepository apiKeyRepository;

    @Inject
    public TaskResource(
            TaskRepository taskRepository,
            SignupRepository signupRepository,
            LeadRepository leadRepository,
            SalesRequestRepository salesRequestRepository,
            PartnershipRequestRepository partnershipRequestRepository,
            ApiKeyRepository apiKeyRepository) {
        this.taskRepository = taskRepository;
        this.signupRepository = signupRepository;
        this.leadRepository = leadRepository;
        this.salesRequestRepository = salesRequestRepository;
        this.partnershipRequestRepository = partnershipRequestRepository;
        this.apiKeyRepository = apiKeyRepository;
    }

    @GET
    public PageResponse<Task> list(
            @QueryParam("name") String name,
            @QueryParam("created_at") String createdAt,
            @QueryParam("offset") Integer offset,
            @QueryParam("limit") Integer limit,
            @QueryParam("resource_type") String resourceType,
            @QueryParam("resource_id") Long resourceId,
            @QueryParam("archived") Boolean archived) {
        var criteria = ListQuery.parse(name, createdAt, offset, limit);
        String resolvedType = resolveListResourceType(resourceType, resourceId);
        return new PageResponse<>(
                taskRepository.search(criteria, resolvedType, resourceId, archived),
                taskRepository.count(criteria, resolvedType, resourceId, archived),
                criteria.offset(),
                criteria.limit());
    }

    @GET
    @Path("/{id}")
    public Task get(@PathParam("id") Long id) {
        return taskRepository.findById(id)
                .orElseThrow(NotFoundException::new);
    }

    @POST
    public Response create(TaskCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.name(), "name");
        requireNonBlank(body.content(), "content");
        if (body.resourceId() == null) {
            throw new IllegalArgumentException("resourceId is required");
        }

        String resourceType = TaskResourceType.parse(body.resourceType());
        requireParent(resourceType, body.resourceId());

        Task created = taskRepository.save(
                body.name().trim(),
                body.content().trim(),
                createdByOrDefault(body.createdBy()),
                resourceType,
                body.resourceId());
        return Response.status(Response.Status.CREATED).entity(created).build();
    }

    @PUT
    @Path("/{id}")
    public Task update(@PathParam("id") Long id, TaskCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.name(), "name");
        requireNonBlank(body.content(), "content");

        return taskRepository.update(
                        id,
                        body.name().trim(),
                        body.content().trim(),
                        createdByOrDefault(body.createdBy()))
                .orElseThrow(NotFoundException::new);
    }

    @PUT
    @Path("/{id}/archived")
    public Task setArchived(@PathParam("id") Long id, TaskArchiveRequest body) {
        if (body == null || body.archived() == null) {
            throw new IllegalArgumentException("archived is required");
        }
        return taskRepository.setArchived(id, body.archived())
                .orElseThrow(NotFoundException::new);
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        if (!taskRepository.deleteById(id)) {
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
        return hasType ? TaskResourceType.parse(resourceType) : null;
    }

    private void requireParent(String resourceType, Long resourceId) {
        boolean exists = switch (resourceType) {
            case TaskResourceType.SIGNUP -> signupRepository.findById(resourceId).isPresent();
            case TaskResourceType.LEAD -> leadRepository.findById(resourceId).isPresent();
            case TaskResourceType.SALES_REQUEST -> salesRequestRepository.findById(resourceId).isPresent();
            case TaskResourceType.PARTNERSHIP_REQUEST ->
                    partnershipRequestRepository.findById(resourceId).isPresent();
            case TaskResourceType.API_KEY -> apiKeyRepository.findById(resourceId).isPresent();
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
