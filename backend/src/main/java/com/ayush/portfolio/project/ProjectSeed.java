package com.ayush.portfolio.project;

import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ProjectSeed implements ApplicationRunner {
    private final ProjectRepository repository;
    public ProjectSeed(ProjectRepository repository) { this.repository = repository; }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedIfMissing(new Project("trackmyfin", "TrackMyFin", "Personal finance",
                "TrackMyFin is an AI-powered personal finance management application designed to help users track income, manage expenses, set monthly budgets, and visualize financial trends through interactive dashboards. Built using Spring Boot, React.js, TypeScript, and MySQL, it features secure JWT authentication, RESTful APIs, category-wise expense analysis, and PDF/Excel report exports. Integrated with Gemini AI, it provides intelligent budget recommendations, unusual transaction alerts, and OCR-based receipt scanning to support smarter financial decisions.",
                0, List.of("Spring Boot", "React", "TypeScript", "MySQL", "JWT"),
                List.of("Income & expenses", "Monthly budgets", "Category charts")));
        seedIfMissing(new Project("journalapp", "JournalApp", "Journaling",
                "A journal application built with Spring Boot and MongoDB.",
                1, List.of("Spring Boot", "MongoDB", "Java", "REST APIs"),
                List.of("Entry persistence", "REST endpoints")));
        seedIfMissing(new Project("student-api", "Student API", "Backend REST API",
                "A Spring Boot REST API for student records, input validation, and relational database persistence.",
                2, List.of("Java", "Spring Boot", "PostgreSQL", "Docker"),
                List.of("CRUD endpoints", "Schema validation", "Dockerized setup")));

        if (repository.existsById("safarsathi")) {
            repository.deleteById("safarsathi");
        }

        // Upgrade the initial placeholder without overwriting later catalog edits.
        if (repository.findById("techmart")
                .map(project -> "Project details coming soon.".equals(project.toResponse().description()))
                .orElse(true)) {
            repository.save(new Project("techmart", "TechMart", "Full-Stack E-Commerce",
                    "A full-stack e-commerce platform with dedicated customer, admin, and delivery partner portals. Customers browse products, manage their cart, and track orders; admins manage the product catalog; and delivery partners update order status. Kafka powers order notifications, Redis caches frequently requested data, and MinIO stores product images.",
                    3, List.of("React", "Redux", "Bootstrap", "Kafka", "Redis", "MongoDB", "MinIO", "Docker"),
                    List.of("Customer, admin & delivery portals", "Product browsing & cart", "Order tracking & status updates", "Catalog management", "Kafka order notifications", "Redis caching", "MinIO image storage")));
        }
    }

    private void seedIfMissing(Project project) {
        if (!repository.existsById(project.getId())) {
            repository.save(project);
        }
    }
}
