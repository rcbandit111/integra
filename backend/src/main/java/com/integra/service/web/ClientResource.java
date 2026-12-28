package com.integra.service.web;

import com.integra.service.domain.Client;
import com.integra.service.domain.ClientRepository;
import io.quarkus.elytron.security.common.BcryptUtil;
import io.quarkus.security.Authenticated;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Authenticated
@Path("/web/clients")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ClientResource {

    private final ClientRepository clientRepository;

    @Inject
    public ClientResource(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    @GET
    public PageResponse<Client> list(
            @QueryParam("name") String name,
            @QueryParam("created_at") String createdAt,
            @QueryParam("offset") Integer offset,
            @QueryParam("limit") Integer limit) {
        var criteria = ListQuery.parse(name, createdAt, offset, limit);
        return new PageResponse<>(
                clientRepository.search(criteria),
                clientRepository.count(criteria),
                criteria.offset(),
                criteria.limit());
    }

    @GET
    @Path("/{id}")
    public Client get(@PathParam("id") Long id) {
        return clientRepository.findById(id)
                .orElseThrow(NotFoundException::new);
    }

    @POST
    public Response create(ClientCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.email(), "email");
        requireNonBlank(body.password(), "password");
        requireNonBlank(body.confirmPassword(), "confirmPassword");
        requireNonBlank(body.firstName(), "firstName");
        requireNonBlank(body.lastName(), "lastName");
        requireNonBlank(body.company(), "company");

        if (!body.password().equals(body.confirmPassword())) {
            throw new IllegalArgumentException("password and confirmPassword must match");
        }

        String email = body.email().trim();
        if (clientRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("email is already registered");
        }

        String passwordHash = BcryptUtil.bcryptHash(body.password());
        Client created = clientRepository.save(
                email,
                passwordHash,
                body.firstName().trim(),
                body.lastName().trim(),
                body.company().trim(),
                blankToNull(body.registrationNumber()),
                blankToNull(body.industry()),
                blankToNull(body.country()));
        return Response.status(Response.Status.CREATED).entity(created).build();
    }

    @PUT
    @Path("/{id}")
    public Client update(@PathParam("id") Long id, ClientCreateRequest body) {
        if (body == null) {
            throw new IllegalArgumentException("request body is required");
        }
        requireNonBlank(body.email(), "email");
        requireNonBlank(body.firstName(), "firstName");
        requireNonBlank(body.lastName(), "lastName");
        requireNonBlank(body.company(), "company");

        if (!clientRepository.findById(id).isPresent()) {
            throw new NotFoundException();
        }

        String email = body.email().trim();
        if (clientRepository.existsByEmailExcludingId(email, id)) {
            throw new IllegalArgumentException("email is already registered");
        }

        String passwordHash;
        if (body.password() != null && !body.password().isBlank()) {
            requireNonBlank(body.confirmPassword(), "confirmPassword");
            if (!body.password().equals(body.confirmPassword())) {
                throw new IllegalArgumentException("password and confirmPassword must match");
            }
            passwordHash = BcryptUtil.bcryptHash(body.password());
        } else {
            passwordHash = clientRepository.findPasswordHashById(id);
            if (passwordHash == null) {
                throw new NotFoundException();
            }
        }

        return clientRepository.update(
                        id,
                        email,
                        passwordHash,
                        body.firstName().trim(),
                        body.lastName().trim(),
                        body.company().trim(),
                        blankToNull(body.registrationNumber()),
                        blankToNull(body.industry()),
                        blankToNull(body.country()))
                .orElseThrow(NotFoundException::new);
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        if (!clientRepository.deleteById(id)) {
            throw new NotFoundException();
        }
        return Response.noContent().build();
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
