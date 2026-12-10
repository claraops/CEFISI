package fr.upec.cefisi.user;

import fr.upec.cefisi.user.UserDtos.CreateUserRequest;
import fr.upec.cefisi.user.UserDtos.EnrollRequest;
import fr.upec.cefisi.user.UserDtos.EnrollmentDto;
import fr.upec.cefisi.user.UserDtos.ProfileRequest;
import fr.upec.cefisi.user.UserDtos.UpdateUserRequest;
import fr.upec.cefisi.user.UserDtos.UserAdminDto;
import fr.upec.cefisi.user.UserDtos.UserPageDto;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class AdminUserController {

	private final UserService users;
	private final EnrollmentService enrollments;

	public AdminUserController(UserService users, EnrollmentService enrollments) {
		this.users = users;
		this.enrollments = enrollments;
	}

	@GetMapping("/api/admin/users")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	public UserPageDto list(@RequestParam(required = false) String role, @RequestParam(required = false) String q,
			@RequestParam(defaultValue = "false") boolean blocked, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
		return users.search(role, q, blocked, page, size);
	}

	@PostMapping("/api/admin/users")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	@ResponseStatus(HttpStatus.CREATED)
	public UserAdminDto create(@Valid @RequestBody CreateUserRequest request, Authentication auth) {
		return users.create(request, Integer.valueOf(auth.getName()));
	}

	@PutMapping("/api/admin/users/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	public UserAdminDto update(@PathVariable Integer id, @Valid @RequestBody UpdateUserRequest request, Authentication auth) {
		return users.update(id, request, Integer.valueOf(auth.getName()));
	}

	@GetMapping("/api/admin/users/{id}/enrollments")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	public List<EnrollmentDto> enrollmentsOf(@PathVariable Integer id) {
		return enrollments.ofUser(id);
	}

	@PostMapping("/api/admin/enrollments")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	@ResponseStatus(HttpStatus.CREATED)
	public void enroll(@Valid @RequestBody EnrollRequest request) {
		enrollments.enroll(request.userId(), request.sessionId());
	}

	@DeleteMapping("/api/admin/enrollments/{userId}/{sessionId}")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void withdraw(@PathVariable Integer userId, @PathVariable Integer sessionId) {
		enrollments.withdraw(userId, sessionId);
	}

	@GetMapping("/api/me/profile")
	@PreAuthorize("isAuthenticated()")
	public UserDtos.MyProfileDto myProfile(Authentication auth) {
		return users.myProfile(Integer.valueOf(auth.getName()));
	}

	@PostMapping("/api/me/password")
	@PreAuthorize("isAuthenticated()")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void changePassword(@Valid @RequestBody UserDtos.PasswordRequest request, Authentication auth) {
		users.changePassword(Integer.valueOf(auth.getName()), request.currentPassword(), request.newPassword());
	}

	/** Own profile only: the id comes from the session, never from the request. */
	@PatchMapping("/api/me")
	@PreAuthorize("isAuthenticated()")
	public UserAdminDto updateProfile(@Valid @RequestBody ProfileRequest request, Authentication auth) {
		return users.updateProfile(Integer.valueOf(auth.getName()), request);
	}
}
