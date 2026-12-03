package org.vevra.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.vevra.entity.Admin;
import org.vevra.repository.AdminRepository;

import java.util.List;

@Component
public class AdminPasswordMigration implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminPasswordMigration.class);

    private final AdminRepository adminRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public AdminPasswordMigration(AdminRepository adminRepository, BCryptPasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        List<Admin> admins = adminRepository.findAll();

        if (admins.isEmpty()) {
            String envUsername = System.getenv("ADMIN_USERNAME");
            String envPassword = System.getenv("ADMIN_PASSWORD");
            if (envUsername != null && !envUsername.isBlank()
                    && envPassword != null && !envPassword.isBlank()) {
                Admin admin = new Admin();
                admin.setUsername(envUsername);
                admin.setPassword(passwordEncoder.encode(envPassword));
                adminRepository.save(admin);
                log.info("Created admin account: {}", envUsername);
            } else {
                log.warn("No admin account exists. Set ADMIN_USERNAME and ADMIN_PASSWORD env vars to create one.");
            }
            return;
        }

        // Hash any passwords not already BCrypt-encoded
        for (Admin admin : admins) {
            if (!admin.getPassword().startsWith("$2")) {
                admin.setPassword(passwordEncoder.encode(admin.getPassword()));
                adminRepository.save(admin);
                log.info("Migrated password hash for admin: {}", admin.getUsername());
            }
        }
    }
}
