package com.ayush.portfolio.project;

import jakarta.validation.constraints.Pattern;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectService service;
    public ProjectController(ProjectService service) { this.service = service; }

    @GetMapping
    public List<ProjectResponse> list() { return service.list(); }

    @GetMapping("/{id}")
    public ProjectResponse get(@PathVariable @Pattern(regexp = ProjectId.PATTERN,
            message = ProjectId.MESSAGE) String id) {
        return service.get(id);
    }
}
