package com.ayush.portfolio.contact;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotBlank(message = "Please enter your name.")
        @Size(max = 100, message = "Name must be at most 100 characters.")
        String name,

        @NotBlank(message = "Please enter your email address.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 160, message = "Email must be at most 160 characters.")
        String email,

        @Size(max = 160, message = "Subject must be at most 160 characters.")
        String subject,

        @NotBlank(message = "Please enter a message.")
        @Size(min = 10, max = 2000, message = "Message must be between 10 and 2000 characters.")
        String message
) {}
