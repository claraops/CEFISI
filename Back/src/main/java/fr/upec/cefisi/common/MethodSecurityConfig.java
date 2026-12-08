package fr.upec.cefisi.common;

import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

/** Turns on @PreAuthorize: every route declares its minimal role. */
@Configuration
@EnableMethodSecurity
public class MethodSecurityConfig {
}
