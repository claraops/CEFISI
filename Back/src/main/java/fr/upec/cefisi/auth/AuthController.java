package fr.upec.cefisi.auth;

import fr.upec.cefisi.auth.AuthDtos.ForgotPasswordRequest;
import fr.upec.cefisi.auth.AuthDtos.LoginRequest;
import fr.upec.cefisi.auth.AuthDtos.ResetPasswordRequest;
import fr.upec.cefisi.auth.AuthDtos.UserDto;
import fr.upec.cefisi.common.SecurityConfig;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;

@RestController
public class AuthController {

	private final AuthService service;
	private final PasswordResetService passwordReset;
	private final JwtService jwt;
	private final AppUserRepository users;
	private final boolean cookieSecure;

	public AuthController(AuthService service, PasswordResetService passwordReset, JwtService jwt, AppUserRepository users,
			@Value("${app.security.cookie-secure:false}") boolean cookieSecure) {
		this.service = service;
		this.passwordReset = passwordReset;
		this.jwt = jwt;
		this.users = users;
		this.cookieSecure = cookieSecure;
	}

	/** Primes the XSRF-TOKEN cookie before the first write (the login). The cookie is written by CsrfCookieFilter. */
	@GetMapping("/api/auth/csrf")
	public ResponseEntity<Void> csrf() {
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/api/auth/login")
	public ResponseEntity<UserDto> login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
		AuthService.LoginResult result = service.login(request.identifier(), request.password(), http.getRemoteAddr());
		return ResponseEntity.ok()
				.header(HttpHeaders.SET_COOKIE, tokenCookie(result.token(), jwt.getLifetime()).toString())
				.body(UserDto.of(result.user()));
	}

	@PostMapping("/api/auth/forgot-password")
	public ResponseEntity<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
		passwordReset.requestReset(request.email());
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/api/auth/reset-password")
	public ResponseEntity<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
		passwordReset.reset(request.token(), request.password());
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/api/auth/logout")
	@PreAuthorize("isAuthenticated()")
	public ResponseEntity<Void> logout(Authentication authentication) {
		service.logout(authentication.getName());
		return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, tokenCookie("", Duration.ZERO).toString())
				.build();
	}

	@GetMapping("/api/me")
	@PreAuthorize("isAuthenticated()")
	public UserDto me(Authentication authentication) {
		AppUser user = users.findById(Integer.valueOf(authentication.getName()))
				.filter(AppUser::isActive)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account unavailable"));
		return UserDto.of(user);
	}

	@GetMapping("/api/admin/security/blocked-logins")
	@PreAuthorize("hasRole('SUPER_ADMIN')")
	public java.util.List<AuthDtos.BlockedLoginDto> blockedLogins() {
		return service.blockedLogins();
	}

	@PostMapping("/api/admin/users/{id}/unlock")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	public ResponseEntity<Void> unlock(@PathVariable Integer id, HttpServletRequest http) {
		service.unlock(id, http.getRemoteAddr());
		return ResponseEntity.noContent().build();
	}

	private ResponseCookie tokenCookie(String value, Duration maxAge) {
		return ResponseCookie.from(SecurityConfig.TOKEN_COOKIE, value).httpOnly(true).secure(cookieSecure)
				.sameSite("Strict").path("/api").maxAge(maxAge).build();
	}
}
