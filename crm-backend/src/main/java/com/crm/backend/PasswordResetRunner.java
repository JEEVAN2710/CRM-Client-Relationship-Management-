package com.crm.backend;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.entity.Role;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class PasswordResetRunner implements CommandLineRunner {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) throws Exception {
        List<User> allUsers = userRepository.findAll();
        for (User user : allUsers) {
            user.setPassword(passwordEncoder.encode("password"));
            userRepository.save(user);
        }
        System.out.println("SUCCESSFULLY RESET ALL PASSWORDS TO 'password'");
        
        Optional<User> adminOpt = userRepository.findByEmail("admin@crm.com");
        if (adminOpt.isEmpty()) {
            User admin = User.builder()
                .firstName("Admin")
                .lastName("User")
                .email("admin@crm.com")
                .password(passwordEncoder.encode("password"))
                .role(Role.ADMIN)
                .enabled(true)
                .build();
            userRepository.save(admin);
            System.out.println("SUCCESSFULLY CREATED admin@crm.com WITH PASSWORD 'password'");
        }
    }
}
