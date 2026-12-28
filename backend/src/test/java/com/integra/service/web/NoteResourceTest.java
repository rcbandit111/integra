package com.integra.service.web;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;

import org.junit.jupiter.api.Test;

import io.quarkus.test.junit.QuarkusTest;
import io.restassured.http.ContentType;

@QuarkusTest
class NoteResourceTest {

    @Test
    void createGetUpdateDeleteNote() {
        int signupId = createSignup();
        String unique = "MeetingNotes" + System.nanoTime();
        var created = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s",
                          "content": "Discussed roadmap",
                          "createdBy": "Ada",
                          "resourceType": "signup",
                          "resourceId": %d
                        }
                        """.formatted(unique, signupId))
                .when().post("/web/notes")
                .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("name", is(unique))
                .body("content", is("Discussed roadmap"))
                .body("createdBy", is("Ada"))
                .body("resourceType", is("signup"))
                .body("resourceId", is(signupId))
                .body("status", is("Active"))
                .body("createdAt", notNullValue())
                .body("updatedAt", notNullValue())
                .extract();

        int id = created.path("id");
        String createdAt = created.path("createdAt");

        given()
                .when().get("/web/notes/{id}", id)
                .then()
                .statusCode(200)
                .body("id", is(id))
                .body("name", is(unique))
                .body("status", is("Active"));

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s-updated",
                          "content": "Updated notes",
                          "createdBy": "Ada Lovelace"
                        }
                        """.formatted(unique))
                .when().put("/web/notes/{id}", id)
                .then()
                .statusCode(200)
                .body("id", is(id))
                .body("name", is(unique + "-updated"))
                .body("content", is("Updated notes"))
                .body("createdBy", is("Ada Lovelace"))
                .body("createdAt", is(createdAt))
                .body("updatedAt", notNullValue())
                .body("status", is("Active"));

        given()
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Active")
                .when().get("/web/notes")
                .then()
                .statusCode(200)
                .body("items.size()", greaterThanOrEqualTo(1))
                .body("total", greaterThanOrEqualTo(1))
                .body("offset", is(0))
                .body("limit", is(20));

        given()
                .when().delete("/web/notes/{id}", id)
                .then()
                .statusCode(204);

        given()
                .when().get("/web/notes/{id}", id)
                .then()
                .statusCode(404);
    }

    @Test
    void listSupportsNameCreatedAtSearchLazyLoadingAndStatus() {
        int signupId = createSignup();
        String unique = "NoteSearch" + System.nanoTime();
        int id = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s",
                          "content": "Searchable note",
                          "resourceType": "signups",
                          "resourceId": %d
                        }
                        """.formatted(unique, signupId))
                .when().post("/web/notes")
                .then()
                .statusCode(201)
                .body("createdBy", is("Integra"))
                .body("status", is("Active"))
                .extract()
                .path("id");

        String createdAt = given()
                .when().get("/web/notes/{id}", id)
                .then()
                .statusCode(200)
                .extract()
                .path("createdAt");

        given()
                .queryParam("name", unique)
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Active")
                .when().get("/web/notes")
                .then()
                .statusCode(200)
                .body("total", is(1))
                .body("items.size()", is(1))
                .body("items[0].name", is(unique))
                .body("items[0].status", is("Active"));

        given()
                .queryParam("name", unique)
                .queryParam("created_at", createdAt.toString().substring(0, 10))
                .queryParam("offset", 0)
                .queryParam("limit", 1)
                .when().get("/web/notes")
                .then()
                .statusCode(200)
                .body("items.size()", is(1))
                .body("limit", is(1));

        given()
                .queryParam("name", unique)
                .queryParam("offset", 1)
                .queryParam("limit", 1)
                .when().get("/web/notes")
                .then()
                .statusCode(200)
                .body("items.size()", is(0))
                .body("total", is(1))
                .body("offset", is(1));

        given()
                .queryParam("name", "no-such-note-" + unique)
                .when().get("/web/notes")
                .then()
                .statusCode(200)
                .body("items.name", not(hasItem(unique)))
                .body("total", is(0));

        given()
                .contentType(ContentType.JSON)
                .body("""
                        { "status": "Archived" }
                        """)
                .when().put("/web/notes/{id}/status", id)
                .then()
                .statusCode(200)
                .body("status", is("Archived"));

        given()
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Active")
                .when().get("/web/notes")
                .then()
                .statusCode(200)
                .body("items.name", not(hasItem(unique)))
                .body("total", is(0));

        given()
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Archived")
                .when().get("/web/notes")
                .then()
                .statusCode(200)
                .body("items.name", hasItem(unique))
                .body("total", is(1));

        given()
                .queryParam("status", "invalid")
                .when().get("/web/notes")
                .then()
                .statusCode(400)
                .body("error", is("status must be Active or Archived"));

        given()
                .queryParam("created_at", "not-a-date")
                .when().get("/web/notes")
                .then()
                .statusCode(400)
                .body("error", is("created_at must be a date (YYYY-MM-DD) or ISO-8601 timestamp"));

        given()
                .queryParam("limit", 0)
                .when().get("/web/notes")
                .then()
                .statusCode(400);
    }

    @Test
    void createRequiresNameContentAndProfile() {
        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "Incomplete",
                          "content": "Missing profile"
                        }
                        """)
                .when().post("/web/notes")
                .then()
                .statusCode(400)
                .body("error", is("resourceId is required"));

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "Missing parent",
                          "content": "No signup",
                          "resourceType": "signup",
                          "resourceId": 999999
                        }
                        """)
                .when().post("/web/notes")
                .then()
                .statusCode(404);
    }

    @Test
    void getUpdateDeleteUnknownNoteReturns404() {
        given().when().get("/web/notes/{id}", 999999L).then().statusCode(404);

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "Missing",
                          "content": "Does not exist",
                          "createdBy": "Ada"
                        }
                        """)
                .when().put("/web/notes/{id}", 999999L)
                .then()
                .statusCode(404);

        given().when().delete("/web/notes/{id}", 999999L).then().statusCode(404);
    }

    private static int createSignup() {
        String email = "note-ada-" + System.nanoTime() + "@example.com";
        return given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "email": "%s",
                          "password": "secret123",
                          "confirmPassword": "secret123",
                          "firstName": "Ada",
                          "lastName": "Lovelace",
                          "company": "Analytical Engines"
                        }
                        """.formatted(email))
                .when().post("/web/signups")
                .then()
                .statusCode(201)
                .extract()
                .path("id");
    }
}
