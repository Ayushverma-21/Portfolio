package com.ayush.portfolio.project;

import java.util.List;

public record ProjectResponse(String id, String title, String category, String description,
                              List<String> stack, List<String> features) {}
