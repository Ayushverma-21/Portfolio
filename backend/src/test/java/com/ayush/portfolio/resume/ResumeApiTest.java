package com.ayush.portfolio.resume;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ayush.portfolio.ApiTest;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@ApiTest
class ResumeApiTest {
    private static final String UPLOAD_KEY = "test-resume-key";
    private static final byte[] PDF = """
            %PDF-1.4
            1 0 obj
            << /Type /Catalog >>
            endobj
            %%EOF
            """.getBytes(StandardCharsets.UTF_8);

    @TempDir
    static Path temporaryDirectory;

    @Autowired MockMvc mvc;

    @DynamicPropertySource
    static void resumeProperties(DynamicPropertyRegistry registry) {
        registry.add("resume.storage-path", () -> temporaryDirectory.resolve("data").resolve("resume.pdf").toString());
        registry.add("resume.upload-key", () -> UPLOAD_KEY);
    }

    @BeforeEach
    void removeExistingResume() throws Exception {
        Path path = temporaryDirectory.resolve("data").resolve("resume.pdf");
        Files.deleteIfExists(path);
    }

    @Test
    void publicDownloadReturns404UntilPdfIsUploaded() throws Exception {
        mvc.perform(get("/api/resume"))
                .andExpect(status().isNotFound());
        mvc.perform(head("/api/resume"))
                .andExpect(status().isNotFound());
    }

    @Test
    void protectedUploadStoresPdfAndPublicDownloadReturnsIt() throws Exception {
        mvc.perform(multipart("/api/resume")
                        .file(pdf("Ayush Verma Resume.pdf", PDF))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("received"))
                .andExpect(jsonPath("$.sizeBytes").value(PDF.length));

        Path stored = temporaryDirectory.resolve("data").resolve("resume.pdf");
        org.assertj.core.api.Assertions.assertThat(Files.readAllBytes(stored)).isEqualTo(PDF);

        mvc.perform(get("/api/resume"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PDF))
                .andExpect(content().bytes(PDF))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attachment")))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("Ayush-Verma-Resume.pdf")));

        mvc.perform(head("/api/resume"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PDF));
    }

    @Test
    void uploadRequiresCorrectOwnerKey() throws Exception {
        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.pdf", PDF))
                        .header(ResumeController.UPLOAD_KEY_HEADER, "wrong-key"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"));

        mvc.perform(multipart("/api/resume").file(pdf("resume.pdf", PDF)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void onlyNonEmptyPdfUnderFiveMegabytesCanReplaceResume() throws Exception {
        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.pdf", PDF))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isOk());

        byte[] original = PDF;
        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.txt", original))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isBadRequest());

        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.pdf", "not a PDF".getBytes(StandardCharsets.UTF_8)))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isBadRequest());

        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.pdf", new byte[0]))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isBadRequest());

        byte[] tooLarge = new byte[(int) ResumeController.MAX_RESUME_BYTES + 1];
        tooLarge[0] = '%';
        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.pdf", tooLarge))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isPayloadTooLarge());

        mvc.perform(get("/api/resume"))
                .andExpect(content().bytes(original));
    }

    @Test
    void pdfAtFiveMegabyteLimitIsAccepted() throws Exception {
        byte[] maximumSizePdf = new byte[(int) ResumeController.MAX_RESUME_BYTES];
        byte[] header = {'%', 'P', 'D', 'F', '-'};
        System.arraycopy(header, 0, maximumSizePdf, 0, header.length);

        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.pdf", maximumSizePdf))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sizeBytes").value(ResumeController.MAX_RESUME_BYTES));
    }

    @Test
    void validReplacementOverwritesPreviousPdf() throws Exception {
        byte[] replacement = "%PDF-1.7\nreplacement\n%%EOF".getBytes(StandardCharsets.UTF_8);
        mvc.perform(multipart("/api/resume")
                        .file(pdf("resume.pdf", PDF))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isOk());
        mvc.perform(multipart("/api/resume")
                        .file(pdf("replacement.pdf", replacement))
                        .header(ResumeController.UPLOAD_KEY_HEADER, UPLOAD_KEY))
                .andExpect(status().isOk());
        mvc.perform(get("/api/resume"))
                .andExpect(content().bytes(replacement));
    }

    private static MockMultipartFile pdf(String name, byte[] content) {
        return new MockMultipartFile("file", name, MediaType.APPLICATION_PDF_VALUE, content);
    }
}
