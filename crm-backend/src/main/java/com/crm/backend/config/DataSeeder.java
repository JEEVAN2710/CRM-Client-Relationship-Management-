package com.crm.backend.config;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * DataSeeder runs on every startup in the 'dev' profile.
 * Resets ALL user passwords to "password" and ensures all accounts are active.
 * This guarantees predictable dev login credentials after any DB state change.
 */
@Slf4j
@Component
@Profile("dev")
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final String DEV_PASSWORD = "password";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        log.info("DataSeeder [DEV]: Auto password reset is turned OFF.");
        
        // Uncomment the below if you ever need to forcefully reset all user passwords to 'password'
        /*
        List<User> allUsers = userRepository.findAll();
        String encodedPassword = passwordEncoder.encode(DEV_PASSWORD);

        for (User user : allUsers) {
            user.setPassword(encodedPassword);
            user.setEnabled(true);
            user.setDeleted(false);
            userRepository.save(user);
            log.info("DataSeeder: Reset password to '{}' for user -> {} ({})", DEV_PASSWORD, user.getEmail(), user.getRole());
        }

        log.info("DataSeeder: Done. {} accounts processed.", allUsers.size());
        */
    }
}


