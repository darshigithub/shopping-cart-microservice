package com.shoppingcart.user.config;

import com.shoppingcart.user.entity.Role;
import com.shoppingcart.user.entity.UserAccount;
import com.shoppingcart.user.repository.UserAccountRepository;
import java.util.Locale;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(prefix = "app.seed", name = "enabled", havingValue = "true", matchIfMissing = true)
public class SeedUserInitializer implements ApplicationRunner {

    private static final Logger LOGGER = LoggerFactory.getLogger(SeedUserInitializer.class);

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final String adminName;
    private final String adminEmail;
    private final String adminPassword;
    private final String customerName;
    private final String customerEmail;
    private final String customerPassword;

    public SeedUserInitializer(
            UserAccountRepository repository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin.name}") String adminName,
            @Value("${app.seed.admin.email}") String adminEmail,
            @Value("${app.seed.admin.password}") String adminPassword,
            @Value("${app.seed.customer.name}") String customerName,
            @Value("${app.seed.customer.email}") String customerEmail,
            @Value("${app.seed.customer.password}") String customerPassword) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.adminName = adminName;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.customerPassword = customerPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        ensureUser(adminName, adminEmail, adminPassword, Set.of(Role.ROLE_ADMIN));
        ensureUser(customerName, customerEmail, customerPassword, Set.of(Role.ROLE_CUSTOMER));
    }

    private void ensureUser(String name, String emailValue, String password, Set<Role> roles) {
        String email = emailValue.trim().toLowerCase(Locale.ROOT);
        if (repository.existsByEmailIgnoreCase(email)) {
            return;
        }
        UserAccount user = new UserAccount(
                name.trim(),
                email,
                passwordEncoder.encode(password),
                "0000000000",
                "Local POC account",
                "000000",
                roles);
        repository.save(user);
        LOGGER.info("Created local seed user email={} roles={}", email, roles);
    }
}
