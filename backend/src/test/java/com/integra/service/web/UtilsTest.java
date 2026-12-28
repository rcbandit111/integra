package com.integra.service.web;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasItem;

import org.junit.jupiter.api.Test;

import io.quarkus.test.junit.QuarkusTest;

@QuarkusTest
class UtilsTest {

    @Test
    void countriesReturnsAllIsoCountries() {
        given()
                .when().get("/web/countries")
                .then()
                .statusCode(200)
                .body("size()", greaterThan(100))
                .body("", hasItem("United States"))
                .body("", hasItem("United Kingdom"))
                .body("", hasItem("France"));
    }
}
