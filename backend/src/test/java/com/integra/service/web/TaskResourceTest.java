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
class TaskResourceTest {

    @Test
    void createGetUpdateDeleteTask() {
        int signupId = createSignup();
        String unique = "FollowUpTask" + System.nanoTime();
        var created = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s",
                          "content": "Call the customer",
                          "createdBy": "Ada",
                          "resourceType": "signup",
                          "resourceId": %d
                        }
                        """.formatted(unique, signupId))
                .when().post("/web/tasks")
                .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("name", is(unique))
                .body("content", is("Call the customer"))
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
                .when().get("/web/tasks/{id}", id)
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
                          "content": "Updated task",
                          "createdBy": "Ada Lovelace"
                        }
                        """.formatted(unique))
                .when().put("/web/tasks/{id}", id)
                .then()
                .statusCode(200)
                .body("id", is(id))
                .body("name", is(unique + "-updated"))
                .body("content", is("Updated task"))
                .body("createdBy", is("Ada Lovelace"))
                .body("createdAt", is(createdAt))
                .body("updatedAt", notNullValue())
                .body("status", is("Active"));

        given()
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Active")
                .when().get("/web/tasks")
                .then()
                .statusCode(200)
                .body("items.size()", greaterThanOrEqualTo(1))
                .body("total", greaterThanOrEqualTo(1))
                .body("offset", is(0))
                .body("limit", is(20));

        given()
                .when().delete("/web/tasks/{id}", id)
                .then()
                .statusCode(204);

        given()
                .when().get("/web/tasks/{id}", id)
                .then()
                .statusCode(404);
    }

    @Test
    void listSupportsNameCreatedAtSearchLazyLoadingAndStatus() {
        int signupId = createSignup();
        String unique = "TaskSearch" + System.nanoTime();
        int id = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s",
                          "content": "Searchable task",
                          "resourceType": "signups",
                          "resourceId": %d
                        }
                        """.formatted(unique, signupId))
                .when().post("/web/tasks")
                .then()
                .statusCode(201)
                .body("createdBy", is("Integra"))
                .body("status", is("Active"))
                .extract()
                .path("id");

        String createdAt = given()
                .when().get("/web/tasks/{id}", id)
                .then()
                .statusCode(200)
                .extract()
                .path("createdAt");

        given()
                .queryParam("name", unique)
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Active")
                .when().get("/web/tasks")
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
                .when().get("/web/tasks")
                .then()
                .statusCode(200)
                .body("items.size()", is(1))
                .body("limit", is(1));

        given()
                .queryParam("name", unique)
                .queryParam("offset", 1)
                .queryParam("limit", 1)
                .when().get("/web/tasks")
                .then()
                .statusCode(200)
                .body("items.size()", is(0))
                .body("total", is(1))
                .body("offset", is(1));

        given()
                .queryParam("name", "no-such-task-" + unique)
                .when().get("/web/tasks")
                .then()
                .statusCode(200)
                .body("items.name", not(hasItem(unique)))
                .body("total", is(0));

        given()
                .contentType(ContentType.JSON)
                .body("""
                        { "status": "Archived" }
                        """)
                .when().put("/web/tasks/{id}/status", id)
                .then()
                .statusCode(200)
                .body("status", is("Archived"));

        given()
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Active")
                .when().get("/web/tasks")
                .then()
                .statusCode(200)
                .body("items.name", not(hasItem(unique)))
                .body("total", is(0));

        given()
                .queryParam("resource_type", "signup")
                .queryParam("resource_id", signupId)
                .queryParam("status", "Archived")
                .when().get("/web/tasks")
                .then()
                .statusCode(200)
                .body("items.name", hasItem(unique))
                .body("total", is(1));

        given()
                .queryParam("status", "invalid")
                .when().get("/web/tasks")
                .then()
                .statusCode(400)
                .body("error", is("status must be Active or Archived"));

        given()
                .queryParam("created_at", "not-a-date")
                .when().get("/web/tasks")
                .then()
                .statusCode(400)
                .body("error", is("created_at must be a date (YYYY-MM-DD) or ISO-8601 timestamp"));

        given()
                .queryParam("limit", 0)
                .when().get("/web/tasks")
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
                .when().post("/web/tasks")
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
                .when().post("/web/tasks")
                .then()
                .statusCode(404);
    }

    @Test
    void getUpdateDeleteUnknownTaskReturns404() {
        given().when().get("/web/tasks/{id}", 999999L).then().statusCode(404);

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "Missing",
                          "content": "Does not exist",
                          "createdBy": "Ada"
                        }
                        """)
                .when().put("/web/tasks/{id}", 999999L)
                .then()
                .statusCode(404);

        given().when().delete("/web/tasks/{id}", 999999L).then().statusCode(404);
    }

    private static int createSignup() {
        String email = "task-ada-" + System.nanoTime() + "@example.com";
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
