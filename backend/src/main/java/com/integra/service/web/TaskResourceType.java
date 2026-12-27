package com.integra.service.web;

final class TaskResourceType {

    static final String SIGNUP = "signup";
    static final String LEAD = "lead";
    static final String SALES_REQUEST = "sales-request";
    static final String PARTNERSHIP_REQUEST = "partnership-request";

    private TaskResourceType() {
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
            default -> throw new IllegalArgumentException(
                    "resourceType must be signup, lead, sales-request, or partnership-request");
        };
    }
}
