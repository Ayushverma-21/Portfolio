package com.ayush.portfolio.resume;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resume")
public class ResumeController {
    public static final long MAX_RESUME_BYTES = 5L * 1024 * 1024;
    public static final String UPLOAD_KEY_HEADER = "X-Resume-Upload-Key";

    private static final Logger LOGGER = LoggerFactory.getLogger(ResumeController.class);
    private static final String DOWNLOAD_FILENAME = "Ayush-Verma-Resume.pdf";
    private static final String TOO_LARGE_MESSAGE = "Résumé PDF must be 5 MB or smaller.";
    private static final byte[] PDF_MAGIC = new byte[]{'%', 'P', 'D', 'F', '-'};

    private final ResumeService service;
    private final String uploadKey;

    public ResumeController(
            ResumeService service,
            @Value("${resume.upload-key:}") String uploadKey) {
        this.service = service;
        this.uploadKey = uploadKey == null ? "" : uploadKey;
    }

    @GetMapping(produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<Resource> download() {
        if (!service.hasResume()) {
            return ResponseEntity.notFound().build();
        }

        try {
            long contentLength = service.size();
            Resource resource = new FileSystemResource(service.getResumePath());
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentLength(contentLength);
            headers.setContentDisposition(ContentDisposition.attachment()
                    .filename(DOWNLOAD_FILENAME)
                    .build());
            return ResponseEntity.ok().headers(headers).body(resource);
        } catch (IOException exception) {
            throw new ResumeUploadException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not read the uploaded résumé.",
                    exception);
        }
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResumeResponse upload(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(name = UPLOAD_KEY_HEADER, required = false) String providedUploadKey) {
        requireUploadPermission(providedUploadKey);
        byte[] content = validateAndRead(file);

        try {
            service.replaceResume(content);
        } catch (IOException exception) {
            throw new ResumeUploadException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not save the résumé. Please try again.",
                    exception);
        }

        return new ResumeResponse(
                "received",
                "Résumé uploaded. Visitors can now download it.",
                content.length);
    }

    @ExceptionHandler(ResumeUploadException.class)
    public ResponseEntity<ProblemDetail> resumeError(ResumeUploadException exception) {
        if (exception.getStatus().is5xxServerError()) {
            if (exception.getCause() == null) {
                LOGGER.error("Résumé upload failed: {}", exception.getDetail());
            } else {
                LOGGER.error("Résumé upload failed: {}", exception.getDetail(), exception.getCause());
            }
        }
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(exception.getStatus(), exception.getDetail());
        return ResponseEntity.status(exception.getStatus())
                .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(problem);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ProblemDetail> uploadTooLarge(MaxUploadSizeExceededException exception) {
        return resumeError(new ResumeUploadException(
                HttpStatus.PAYLOAD_TOO_LARGE,
                TOO_LARGE_MESSAGE,
                exception));
    }

    private void requireUploadPermission(String providedUploadKey) {
        if (uploadKey.isBlank()) {
            throw new ResumeUploadException(
                    HttpStatus.UNAUTHORIZED,
                    "Résumé uploads are disabled. Set RESUME_UPLOAD_KEY on the server.");
        }

        byte[] expected = uploadKey.getBytes(StandardCharsets.UTF_8);
        byte[] provided = (providedUploadKey == null ? "" : providedUploadKey).getBytes(StandardCharsets.UTF_8);
        if (!MessageDigest.isEqual(expected, provided)) {
            throw new ResumeUploadException(HttpStatus.UNAUTHORIZED, "Invalid résumé upload key.");
        }
    }

    private static byte[] validateAndRead(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResumeUploadException(HttpStatus.BAD_REQUEST, "Choose a non-empty PDF résumé.");
        }
        requireWithinSizeLimit(file.getSize());

        String originalName = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        if (!originalName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ResumeUploadException(HttpStatus.BAD_REQUEST, "Résumé must be a PDF file with a .pdf name.");
        }

        byte[] content;
        try {
            content = file.getBytes();
        } catch (IOException exception) {
            throw new ResumeUploadException(HttpStatus.BAD_REQUEST, "Could not read the uploaded PDF.", exception);
        }

        if (content.length == 0) {
            throw new ResumeUploadException(HttpStatus.BAD_REQUEST, "Choose a non-empty PDF résumé.");
        }
        requireWithinSizeLimit(content.length);
        if (!hasPdfHeader(content)) {
            throw new ResumeUploadException(HttpStatus.BAD_REQUEST, "The uploaded file is not a valid PDF document.");
        }

        return content;
    }

    private static void requireWithinSizeLimit(long size) {
        if (size > MAX_RESUME_BYTES) {
            throw new ResumeUploadException(HttpStatus.PAYLOAD_TOO_LARGE, TOO_LARGE_MESSAGE);
        }
    }

    private static boolean hasPdfHeader(byte[] content) {
        int lastStart = Math.min(1024, content.length - PDF_MAGIC.length);
        for (int offset = 0; offset <= lastStart; offset++) {
            boolean matches = true;
            for (int index = 0; index < PDF_MAGIC.length; index++) {
                if (content[offset + index] != PDF_MAGIC[index]) {
                    matches = false;
                    break;
                }
            }
            if (matches) {
                return true;
            }
        }
        return false;
    }
}
