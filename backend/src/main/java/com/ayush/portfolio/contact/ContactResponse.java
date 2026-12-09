package com.ayush.portfolio.contact;

import java.time.Instant;

public record ContactResponse(Long id, String status, String message, Instant createdAt) {}
