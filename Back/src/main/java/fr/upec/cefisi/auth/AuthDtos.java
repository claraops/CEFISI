package fr.upec.cefisi.auth;

import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {

	private AuthDtos() {
	}

	public record LoginRequest(@NotBlank String identifier, @NotBlank String password) {
	}

	public record UserDto(Integer id, String username, String firstName, String lastName, String email, String role) {

		static UserDto of(AppUser user) {
			return new UserDto(user.getId(), user.getUsername(), user.getFirstName(), user.getLastName(),
					user.getEmail(), user.getRole().getLabel());
		}
	}
}
