package com.ayush.portfolio.resume;

import org.springframework.http.HttpStatus;

public class ResumeUploadException extends RuntimeException {
    private final HttpStatus status;
    private final String detail;

    public ResumeUploadException(HttpStatus status, String detail) {
        super(detail);
        this.status = status;
        this.detail = detail;
    }

    public ResumeUploadException(HttpStatus status, String detail, Throwable cause) {
        super(detail, cause);
        this.status = status;
        this.detail = detail;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getDetail() {
        return detail;
    }
}
