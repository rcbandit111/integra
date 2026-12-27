package com.integra.service.web;

public record ApiKeyCreateRequest(
        String name,
        String apiKey,
        String expireDate,
        String createdBy) {
}
