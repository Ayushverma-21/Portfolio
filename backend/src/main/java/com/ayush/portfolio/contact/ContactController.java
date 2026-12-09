package com.ayush.portfolio.contact;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    private final ContactRepository repository;

    public ContactController(ContactRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<ContactResponse> submit(@Valid @RequestBody ContactRequest request) {
        String subject = request.subject() == null ? "" : request.subject().trim();
        ContactMessage saved = repository.save(new ContactMessage(
                request.name().trim(),
                request.email().trim(),
                subject,
                request.message().trim()
        ));
        return ResponseEntity.status(HttpStatus.CREATED).body(new ContactResponse(
                saved.getId(),
                "received",
                "Thanks for reaching out. Your message has been saved.",
                saved.getCreatedAt()
        ));
    }
}
