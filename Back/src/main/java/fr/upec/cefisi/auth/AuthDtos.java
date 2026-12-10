package fr.upec.cefisi.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

public final class AuthDtos {

	private AuthDtos() {
	}

	public record LoginRequest(@NotBlank String identifier, @NotBlank String password) {
	}

	public record BlockedLoginDto(Integer userId, String username, String ipAddress, LocalDateTime blockedAt,
			LocalDateTime blockedUntil) {
	}

	public record ForgotPasswordRequest(@NotBlank @Email String email) {
	}

	public record ResetPasswordRequest(@NotBlank String token, @NotBlank String password) {
	}

	public record UserDto(Integer id, String username, String firstName, String lastName, String email, String role) {

		static UserDto of(AppUser user) {
			return new UserDto(user.getId(), user.getUsername(), user.getFirstName(), user.getLastName(),
					user.getEmail(), user.getRole().getLabel());
		}
	}
}
