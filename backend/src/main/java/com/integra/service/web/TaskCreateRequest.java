package com.integra.service.web;

public record TaskCreateRequest(
        String name,
        String content,
        String createdBy,
        String resourceType,
        Long resourceId) {
}
