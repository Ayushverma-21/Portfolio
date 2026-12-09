package com.ayush.portfolio;

import com.ayush.portfolio.project.Project;
import com.ayush.portfolio.project.ProjectRepository;
import com.ayush.portfolio.project.ProjectService;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.context.ConfigurableApplicationContext;
import static org.assertj.core.api.Assertions.assertThat;

class PersistenceRestartTest {
    @TempDir Path directory;

    private ConfigurableApplicationContext start() {
        SpringApplication app = new SpringApplication(PortfolioApplication.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        return app.run("--spring.datasource.url=jdbc:h2:file:" + directory.resolve("portfolio").toAbsolutePath(),
                "--spring.jpa.hibernate.ddl-auto=update", "--spring.main.banner-mode=off");
    }

    @Test void recordsAndEditsSurviveApplicationRestartWithoutReseedingOverThem() {
        try (var first = start()) {
            first.getBean(ProjectRepository.class).saveAndFlush(new Project("trackmyfin", "Persistence test title",
                    "Personal finance", "Temporary test data only.", 0,
                    List.of("Java"), List.of("Persisted feature")));
        }
        try (var restarted = start()) {
            var service = restarted.getBean(ProjectService.class);
            assertThat(service.list()).hasSize(4);
            assertThat(service.get("trackmyfin").title()).isEqualTo("Persistence test title");
            assertThat(service.get("trackmyfin").features()).containsExactly("Persisted feature");
        }
    }
}
