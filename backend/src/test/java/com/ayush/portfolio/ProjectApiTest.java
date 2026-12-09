package com.ayush.portfolio;

import com.ayush.portfolio.project.ProjectSeed;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ApiTest
class ProjectApiTest {
    @Autowired MockMvc mvc;
    @Autowired ProjectSeed seed;

    @Test void seededProjectsAreOrderedAndSeedIsIdempotent() throws Exception {
        seed.run(new DefaultApplicationArguments());
        mvc.perform(get("/api/projects")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4))
                .andExpect(jsonPath("$[0].id").value("trackmyfin"))
                .andExpect(jsonPath("$[0].stack[0]").value("Spring Boot"))
                .andExpect(jsonPath("$[1].id").value("journalapp"))
                .andExpect(jsonPath("$[2].id").value("student-api"))
                .andExpect(jsonPath("$[3].id").value("techmart"));
    }

    @Test void projectDetailIncludesPersistedFeatures() throws Exception {
        mvc.perform(get("/api/projects/trackmyfin")).andExpect(status().isOk())
                .andExpect(jsonPath("$.features[1]").value("Monthly budgets"));
    }

    @Test void unknownProjectReturnsProblemDetail() throws Exception {
        mvc.perform(get("/api/projects/missing")).andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test void malformedIdReturnsValidationError() throws Exception {
        mvc.perform(get("/api/projects/INVALID!")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Invalid project ID. Use 1–64 lowercase letters, digits, or hyphens."));
    }

    @Test void catalogHasNoPublicWriteEndpoint() throws Exception {
        mvc.perform(post("/api/projects").contentType("application/json").content("{}"))
                .andExpect(status().isMethodNotAllowed()).andExpect(jsonPath("$.status").value(405));
    }
}
