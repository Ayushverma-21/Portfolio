package com.ayush.portfolio.project;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ProjectService {
    private final ProjectRepository repository;
    public ProjectService(ProjectRepository repository) { this.repository = repository; }

    public List<ProjectResponse> list() {
        return repository.findAllByOrderByDisplayOrderAscIdAsc().stream().map(Project::toResponse).toList();
    }

    public ProjectResponse get(String id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found.")).toResponse();
    }
}
