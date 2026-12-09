package com.ayush.portfolio.resume;

import java.io.IOException;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class ResumeService {
    private final Path resumePath;

    public ResumeService(@Value("${resume.storage-path:./data/resume.pdf}") String storagePath) {
        this.resumePath = Path.of(storagePath).toAbsolutePath().normalize();
    }

    public Path getResumePath() {
        return resumePath;
    }

    public boolean hasResume() {
        return Files.isRegularFile(resumePath);
    }

    public long size() throws IOException {
        return Files.size(resumePath);
    }

    public synchronized void replaceResume(byte[] content) throws IOException {
        Path parent = resumePath.getParent();
        if (parent != null) {
            Files.createDirectories(parent);
        }

        Path temporary = Files.createTempFile(parent, ".resume-", ".tmp");
        try {
            Files.write(temporary, content);
            try {
                Files.move(
                        temporary,
                        resumePath,
                        StandardCopyOption.REPLACE_EXISTING,
                        StandardCopyOption.ATOMIC_MOVE);
            } catch (AtomicMoveNotSupportedException exception) {
                Files.move(temporary, resumePath, StandardCopyOption.REPLACE_EXISTING);
            }
        } finally {
            Files.deleteIfExists(temporary);
        }
    }
}
