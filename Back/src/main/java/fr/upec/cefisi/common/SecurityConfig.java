package fr.upec.cefisi.common;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationProvider;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.web.util.WebUtils;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import jakarta.servlet.http.Cookie;

/**
 * Stateless API security: a JWT (HS512, signed by Spring Security) carried in an HttpOnly cookie, with CSRF
 * protection by double-submit cookie (XSRF-TOKEN cookie echoed in the X-XSRF-TOKEN header).
 */
@Configuration
public class SecurityConfig {

	public static final String TOKEN_COOKIE = "CEFISI_TOKEN";
	private static final int MIN_SECRET_BYTES = 64;

	@Bean
	SecretKey jwtKey(@Value("${app.security.jwt-secret:}") String secret) {
		byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
		if (bytes.length < MIN_SECRET_BYTES) {
			throw new IllegalStateException(
					"app.security.jwt-secret (env JWT_SECRET) must be at least " + MIN_SECRET_BYTES + " bytes long");
		}
		return new SecretKeySpec(bytes, "HmacSHA512");
	}

	@Bean
	JwtEncoder jwtEncoder(SecretKey jwtKey) {
		return new NimbusJwtEncoder(new ImmutableSecret<>(jwtKey));
	}

	@Bean
	JwtDecoder jwtDecoder(SecretKey jwtKey) {
		return NimbusJwtDecoder.withSecretKey(jwtKey).macAlgorithm(MacAlgorithm.HS512).build();
	}

	/** Argon2id: memory-hard, the strongest password hash Spring Security offers. */
	@Bean
	PasswordEncoder passwordEncoder() {
		return Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();
	}

	@Bean
	Clock clock() {
		return Clock.systemDefaultZone();
	}

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http, JwtDecoder jwtDecoder) throws Exception {
		BearerTokenResolver cookieResolver = request -> {
			String path = request.getRequestURI();
			if (path.equals("/api/auth/login") || path.equals("/api/auth/csrf")
					|| path.equals("/api/auth/forgot-password") || path.equals("/api/auth/reset-password")) {
				return null; // public routes must work even with a stale cookie
			}
			Cookie cookie = WebUtils.getCookie(request, TOKEN_COOKIE);
			return cookie != null ? cookie.getValue() : null;
		};
		JwtGrantedAuthoritiesConverter authorities = new JwtGrantedAuthoritiesConverter();
		authorities.setAuthoritiesClaimName("role");
		authorities.setAuthorityPrefix("ROLE_");
		JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
		converter.setJwtGrantedAuthoritiesConverter(authorities);

		// The token filter is added by hand: Spring's oauth2ResourceServer() switches CSRF off for every request that
		// carries a token, and here the token is a cookie, so CSRF protection must stay on.
		JwtAuthenticationProvider provider = new JwtAuthenticationProvider(jwtDecoder);
		provider.setJwtAuthenticationConverter(converter);
		BearerTokenAuthenticationFilter bearerFilter = new BearerTokenAuthenticationFilter(
				new ProviderManager(provider));
		bearerFilter.setBearerTokenResolver(cookieResolver);
		bearerFilter.setAuthenticationEntryPoint(JsonErrorHandlers.ENTRY_POINT);

		http
				.csrf(csrf -> csrf.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
						.csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
				.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(a -> a
						.requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/forgot-password",
								"/api/auth/reset-password", "/api/contact-messages")
						.permitAll()
						.requestMatchers(HttpMethod.GET, "/api/auth/csrf", "/api/trainings/**", "/api/team-members",
								"/api/pages/**", "/api/settings/public", "/api/sessions/next", "/api/media/*")
						.permitAll()
						.anyRequest().authenticated())
				.exceptionHandling(e -> e.authenticationEntryPoint(JsonErrorHandlers.ENTRY_POINT)
						.accessDeniedHandler(JsonErrorHandlers.ACCESS_DENIED))
				.httpBasic(b -> b.disable())
				.formLogin(f -> f.disable())
				.addFilterAfter(new CsrfCookieFilter(), BasicAuthenticationFilter.class)
				.addFilterBefore(bearerFilter, AuthorizationFilter.class);
		return http.build();
	}
}
