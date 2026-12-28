package com.integra.service.web;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;
import static org.hamcrest.Matchers.nullValue;

import org.junit.jupiter.api.Test;

import io.quarkus.test.junit.QuarkusTest;
import io.restassured.http.ContentType;

@QuarkusTest
class ClientResourceTest {

    @Test
    void createGetUpdateDeleteClient() {
        String email = "web-client-" + System.nanoTime() + "@example.com";
        int id = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "email": "%s",
                          "password": "secret123",
                          "confirmPassword": "secret123",
                          "firstName": "Ada",
                          "lastName": "Lovelace",
                          "company": "Analytical Engines",
                          "registrationNumber": "REG-1",
                          "industry": "fintech",
                          "country": "UK"
                        }
                        """.formatted(email))
                .when().post("/web/clients")
                .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("email", is(email))
                .body("password", nullValue())
                .body("passwordHash", nullValue())
                .extract().path("id");

        given()
                .when().get("/web/clients/{id}", id)
                .then()
                .statusCode(200)
                .body("id", is(id))
                .body("email", is(email));

        String updatedEmail = "web-client-updated-" + System.nanoTime() + "@example.com";
        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "email": "%s",
                          "firstName": "Augusta",
                          "lastName": "King",
                          "company": "Analytical Engines Ltd",
                          "industry": "banking",
                          "country": "FR"
                        }
                        """.formatted(updatedEmail))
                .when().put("/web/clients/{id}", id)
                .then()
                .statusCode(200)
                .body("id", is(id))
                .body("email", is(updatedEmail))
                .body("firstName", is("Augusta"))
                .body("company", is("Analytical Engines Ltd"));

        given()
                .when().get("/web/clients")
                .then()
                .statusCode(200)
                .body("items.size()", greaterThanOrEqualTo(1))
                .body("total", greaterThanOrEqualTo(1))
                .body("offset", is(0))
                .body("limit", is(20));

        given()
                .when().delete("/web/clients/{id}", id)
                .then()
                .statusCode(204);

        given()
                .when().get("/web/clients/{id}", id)
                .then()
                .statusCode(404);
    }

    @Test
    void listSupportsNameCreatedAtSearchAndLazyLoading() {
        String unique = "SearchClient" + System.nanoTime();
        String email = unique.toLowerCase() + "@example.com";
        String createdAt = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "email": "%s",
                          "password": "secret123",
                          "confirmPassword": "secret123",
                          "firstName": "%s",
                          "lastName": "Lovelace",
                          "company": "Analytical Engines"
                        }
                        """.formatted(email, unique))
                .when().post("/web/clients")
                .then()
                .statusCode(201)
                .extract()
                .path("createdAt");

        given()
                .queryParam("name", unique)
                .when().get("/web/clients")
                .then()
                .statusCode(200)
                .body("total", is(1))
                .body("items.size()", is(1))
                .body("items[0].email", is(email));

        given()
                .queryParam("name", unique)
                .queryParam("created_at", createdAt.toString().substring(0, 10))
                .queryParam("offset", 0)
                .queryParam("limit", 1)
                .when().get("/web/clients")
                .then()
                .statusCode(200)
                .body("items.size()", is(1))
                .body("limit", is(1));

        given()
                .queryParam("name", unique)
                .queryParam("offset", 1)
                .queryParam("limit", 1)
                .when().get("/web/clients")
                .then()
                .statusCode(200)
                .body("items.size()", is(0))
                .body("total", is(1))
                .body("offset", is(1));

        given()
                .queryParam("name", "no-such-person-" + unique)
                .when().get("/web/clients")
                .then()
                .statusCode(200)
                .body("items.email", not(hasItem(email)))
                .body("total", is(0));

        given()
                .queryParam("created_at", "not-a-date")
                .when().get("/web/clients")
                .then()
                .statusCode(400)
                .body("error", is("created_at must be a date (YYYY-MM-DD) or ISO-8601 timestamp"));

        given()
                .queryParam("limit", 0)
                .when().get("/web/clients")
                .then()
                .statusCode(400);
    }

    @Test
    void noteCanAttachToClient() {
        String email = "client-note-" + System.nanoTime() + "@example.com";
        int clientId = given()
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
                .when().post("/web/clients")
                .then()
                .statusCode(201)
                .extract()
                .path("id");

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "Client follow-up",
                          "content": "Call this client",
                          "resourceType": "clients",
                          "resourceId": %d
                        }
                        """.formatted(clientId))
                .when().post("/web/notes")
                .then()
                .statusCode(201)
                .body("resourceType", is("client"))
                .body("resourceId", is(clientId));
    }

    @Test
    void getUpdateDeleteUnknownClientReturns404() {
        given().when().get("/web/clients/{id}", 999999L).then().statusCode(404);

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "email": "missing@example.com",
                          "firstName": "Ada",
                          "lastName": "Lovelace",
                          "company": "Analytical Engines"
                        }
                        """)
                .when().put("/web/clients/{id}", 999999L)
                .then()
                .statusCode(404);

        given().when().delete("/web/clients/{id}", 999999L).then().statusCode(404);
    }
}
