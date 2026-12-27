package com.integra.service.web;

public record NoteCreateRequest(
        String name,
        String content,
        String createdBy,
        String resourceType,
        Long resourceId) {
}
