package com.ayush.portfolio.project;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "portfolio_projects")
public class Project {
    @Id
    @Pattern(regexp = ProjectId.PATTERN)
    @Column(length = 64)
    private String id;
    @NotBlank @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String title;
    @NotBlank @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String category;
    @NotBlank @Size(max = 2000)
    @Column(nullable = false, length = 2000)
    private String description;
    private int displayOrder;
    @ElementCollection
    @CollectionTable(name = "project_stack", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "position")
    @Column(name = "technology")
    private List<@NotBlank @Size(max = 80) String> stack = new ArrayList<>();
    @ElementCollection
    @CollectionTable(name = "project_features", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "position")
    @Column(name = "feature")
    private List<@NotBlank @Size(max = 200) String> features = new ArrayList<>();

    protected Project() {}

    public Project(String id, String title, String category, String description, int displayOrder,
                   List<String> stack, List<String> features) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.description = description;
        this.displayOrder = displayOrder;
        this.stack = new ArrayList<>(stack);
        this.features = new ArrayList<>(features);
    }

    public String getId() { return id; }

    public ProjectResponse toResponse() {
        return new ProjectResponse(id, title, category, description, List.copyOf(stack), List.copyOf(features));
    }
}
