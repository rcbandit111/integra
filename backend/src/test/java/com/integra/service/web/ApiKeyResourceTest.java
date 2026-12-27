package com.integra.service.web;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;
import static org.hamcrest.Matchers.startsWith;

import org.junit.jupiter.api.Test;

import io.quarkus.test.junit.QuarkusTest;
import io.restassured.http.ContentType;

@QuarkusTest
class ApiKeyResourceTest {

    @Test
    void createGetUpdateDeleteApiKey() {
        String unique = "BillingKey" + System.nanoTime();
        var created = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s",
                          "expireDate": "2027-12-31",
                          "createdBy": "Ada"
                        }
                        """.formatted(unique))
                .when().post("/web/api-keys")
                .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("name", is(unique))
                .body("apiKey", startsWith("ig_"))
                .body("createdBy", is("Ada"))
                .body("createdAt", notNullValue())
                .body("updatedAt", notNullValue())
                .extract();

        int id = created.path("id");
        String apiKey = created.path("apiKey");
        String createdAt = created.path("createdAt");

        given()
                .when().get("/web/api-keys/{id}", id)
                .then()
                .statusCode(200)
                .body("id", is(id))
                .body("name", is(unique))
                .body("apiKey", is(apiKey));

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s-updated",
                          "apiKey": "%s",
                          "expireDate": "2028-06-30",
                          "createdBy": "Ada Lovelace"
                        }
                        """.formatted(unique, apiKey))
                .when().put("/web/api-keys/{id}", id)
                .then()
                .statusCode(200)
                .body("id", is(id))
                .body("name", is(unique + "-updated"))
                .body("apiKey", is(apiKey))
                .body("createdBy", is("Ada Lovelace"))
                .body("createdAt", is(createdAt))
                .body("updatedAt", notNullValue());

        given()
                .when().get("/web/api-keys")
                .then()
                .statusCode(200)
                .body("items.size()", greaterThanOrEqualTo(1))
                .body("total", greaterThanOrEqualTo(1))
                .body("offset", is(0))
                .body("limit", is(20));

        given()
                .when().delete("/web/api-keys/{id}", id)
                .then()
                .statusCode(204);

        given()
                .when().get("/web/api-keys/{id}", id)
                .then()
                .statusCode(404);
    }

    @Test
    void listSupportsNameCreatedAtSearchAndLazyLoading() {
        String unique = "SearchApiKey" + System.nanoTime();
        String createdAt = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s",
                          "createdBy": "Ada"
                        }
                        """.formatted(unique))
                .when().post("/web/api-keys")
                .then()
                .statusCode(201)
                .extract()
                .path("createdAt");

        given()
                .queryParam("name", unique)
                .when().get("/web/api-keys")
                .then()
                .statusCode(200)
                .body("total", is(1))
                .body("items.size()", is(1))
                .body("items[0].name", is(unique));

        given()
                .queryParam("name", unique)
                .queryParam("created_at", createdAt.toString().substring(0, 10))
                .queryParam("offset", 0)
                .queryParam("limit", 1)
                .when().get("/web/api-keys")
                .then()
                .statusCode(200)
                .body("items.size()", is(1))
                .body("limit", is(1));

        given()
                .queryParam("name", unique)
                .queryParam("offset", 1)
                .queryParam("limit", 1)
                .when().get("/web/api-keys")
                .then()
                .statusCode(200)
                .body("items.size()", is(0))
                .body("total", is(1))
                .body("offset", is(1));

        given()
                .queryParam("name", "no-such-key-" + unique)
                .when().get("/web/api-keys")
                .then()
                .statusCode(200)
                .body("items.name", not(hasItem(unique)))
                .body("total", is(0));

        given()
                .queryParam("created_at", "not-a-date")
                .when().get("/web/api-keys")
                .then()
                .statusCode(400)
                .body("error", is("created_at must be a date (YYYY-MM-DD) or ISO-8601 timestamp"));

        given()
                .queryParam("limit", 0)
                .when().get("/web/api-keys")
                .then()
                .statusCode(400);
    }

    @Test
    void noteCanAttachToApiKey() {
        String unique = "ApiKeyNote" + System.nanoTime();
        int apiKeyId = given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "%s"
                        }
                        """.formatted(unique))
                .when().post("/web/api-keys")
                .then()
                .statusCode(201)
                .extract()
                .path("id");

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "API key follow-up",
                          "content": "Rotate this key",
                          "resourceType": "api-keys",
                          "resourceId": %d
                        }
                        """.formatted(apiKeyId))
                .when().post("/web/notes")
                .then()
                .statusCode(201)
                .body("resourceType", is("api-key"))
                .body("resourceId", is(apiKeyId));
    }

    @Test
    void getUpdateDeleteUnknownApiKeyReturns404() {
        given().when().get("/web/api-keys/{id}", 999999L).then().statusCode(404);

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "Missing key"
                        }
                        """)
                .when().put("/web/api-keys/{id}", 999999L)
                .then()
                .statusCode(404);

        given().when().delete("/web/api-keys/{id}", 999999L).then().statusCode(404);
    }

    @Test
    void createRequiresNameAndRejectsInvalidExpireDate() {
        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": " "
                        }
                        """)
                .when().post("/web/api-keys")
                .then()
                .statusCode(400)
                .body("error", is("name is required"));

        given()
                .contentType(ContentType.JSON)
                .body("""
                        {
                          "name": "Bad expiry",
                          "expireDate": "not-a-date"
                        }
                        """)
                .when().post("/web/api-keys")
                .then()
                .statusCode(400)
                .body("error", is("expireDate must be a date (YYYY-MM-DD) or ISO-8601 timestamp"));
    }
}
