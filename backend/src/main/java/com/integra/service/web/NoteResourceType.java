package com.integra.service.web;

final class NoteResourceType {

    static final String SIGNUP = "signup";
    static final String LEAD = "lead";
    static final String SALES_REQUEST = "sales-request";
    static final String PARTNERSHIP_REQUEST = "partnership-request";
    static final String API_KEY = "api-key";

    private NoteResourceType() {
    }

    static String parse(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("resourceType is required");
        }

        return switch (value.trim()) {
            case SIGNUP, "signups" -> SIGNUP;
            case LEAD, "leads" -> LEAD;
            case SALES_REQUEST, "sales-requests" -> SALES_REQUEST;
            case PARTNERSHIP_REQUEST, "partnership-requests" -> PARTNERSHIP_REQUEST;
            case API_KEY, "api-keys" -> API_KEY;
            default -> throw new IllegalArgumentException(
                    "resourceType must be signup, lead, sales-request, partnership-request, or api-key");
        };
    }
}
