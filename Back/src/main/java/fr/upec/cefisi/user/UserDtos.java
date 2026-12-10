package fr.upec.cefisi.user;

import fr.upec.cefisi.auth.AppUser;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class UserDtos {

	private UserDtos() {
	}

	static final String PHONE = "^$|^[0-9+().\\s-]{6,20}$";
	static final String ROLE = "SUPER_ADMIN|ADMIN|TEACHER|STUDENT";

	/** No password: the account is created with an unusable one and the person sets it through the reset link. */
	public record CreateUserRequest(@NotBlank @Pattern(regexp = "^[a-zA-Z0-9._-]{3,50}$", message = "3 to 50 letters, digits, dot, dash or underscore") String username,
			@NotBlank @Size(max = 100) String firstName, @NotBlank @Size(max = 100) String lastName,
			@NotBlank @Email @Size(max = 255) String email, @NotNull @Pattern(regexp = ROLE) String role,
			@Pattern(regexp = PHONE) String phone, @Size(max = 100) String position) {
	}

	/** Role and active are separate from the profile: they are the sensitive fields. */
	public record UpdateUserRequest(@NotBlank @Size(max = 100) String firstName, @NotBlank @Size(max = 100) String lastName,
			@NotBlank @Email @Size(max = 255) String email, @NotNull @Pattern(regexp = ROLE) String role,
			@Pattern(regexp = PHONE) String phone, @Size(max = 100) String position, boolean active) {
	}

	public record ProfileRequest(@NotBlank @Size(max = 100) String firstName, @NotBlank @Size(max = 100) String lastName,
			@Pattern(regexp = PHONE) String phone, @Size(max = 100) String position) {
	}

	public record PasswordRequest(@NotBlank @Size(max = 128) String currentPassword,
			@NotBlank @Size(max = 128) String newPassword) {
	}

	public record TrainingRefDto(Integer id, String slug, String title) {
	}

	/** The signed-in person's own page: identity, enrollments (student) or trainings taught (teacher). */
	public record MyProfileDto(UserAdminDto user, List<EnrollmentDto> enrollments, List<TrainingRefDto> taughtTrainings) {
	}

	public record EnrollRequest(@NotNull Integer userId, @NotNull Integer sessionId) {
	}

	public record UserAdminDto(Integer id, String username, String firstName, String lastName, String email,
			String role, boolean active, String phone, String position, LocalDateTime createdAt,
			LocalDateTime lastLoginAt, boolean blocked) {

		static UserAdminDto of(AppUser u) {
			return of(u, false);
		}

		static UserAdminDto of(AppUser u, boolean blocked) {
			return new UserAdminDto(u.getId(), u.getUsername(), u.getFirstName(), u.getLastName(), u.getEmail(),
					u.getRole().getLabel(), u.isActive(), u.getPhone(), u.getPosition(), u.getCreatedAt(),
					u.getLastLoginAt(), blocked);
		}
	}

	public record UserPageDto(List<UserAdminDto> content, int page, int size, long totalElements, int totalPages) {
	}

	public record EnrollmentDto(Integer sessionId, Integer trainingId, String trainingTitle, LocalDate startDate,
			LocalDate enrolledOn, String status) {
	}
}
