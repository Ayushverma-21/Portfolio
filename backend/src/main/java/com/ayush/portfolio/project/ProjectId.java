package com.ayush.portfolio.project;

public final class ProjectId {
    public static final String PATTERN = "[a-z0-9-]{1,64}";
    public static final String MESSAGE = "Use 1–64 lowercase letters, digits, or hyphens.";

    private ProjectId() {
    }
}
