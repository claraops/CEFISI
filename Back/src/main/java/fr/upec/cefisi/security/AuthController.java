package fr.upec.cefisi.security;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import fr.upec.cefisi.common.ApiError;
import fr.upec.cefisi.user.AppUser;
import fr.upec.cefisi.user.UserService;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
public class AuthController {

	private final AuthService authService;

	private final UserService userService;

	public AuthController(AuthService authService, UserService userService) {
		this.authService = authService;
		this.userService = userService;
	}

	public record LoginRequest(String email, String password) {
	}

	public record CsrfResponse(String headerName, String parameterName, String token) {
	}

	@GetMapping("/auth/csrf")
	public CsrfResponse csrf(CsrfToken token) {
		return new CsrfResponse(token.getHeaderName(), token.getParameterName(), token.getToken());
	}

	@PostMapping("/auth/login")
	public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpServletRequest httpRequest) {
		try {
			AppUser user = authService.login(request.email(), request.password(), httpRequest);
			return ResponseEntity.ok(user);
		}
		catch (AuthenticationException exception) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
				.body(new ApiError("Adresse e-mail ou mot de passe incorrect."));
		}
	}

	@GetMapping("/me")
	public ResponseEntity<?> me(Authentication authentication) {
		if (authentication == null || !authentication.isAuthenticated()) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
				.body(new ApiError("Aucune session active."));
		}
		try {
			return ResponseEntity.ok(userService.findByEmail(authentication.getName()));
		}
		catch (RuntimeException exception) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
				.body(new ApiError("Aucune session active."));
		}
	}
}
