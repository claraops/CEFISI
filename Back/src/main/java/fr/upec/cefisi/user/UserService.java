package fr.upec.cefisi.user;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.auth.AppUserRepository;
import fr.upec.cefisi.auth.PasswordResetService;
import fr.upec.cefisi.role.Role;
import fr.upec.cefisi.role.RoleRepository;
import fr.upec.cefisi.user.UserDtos.CreateUserRequest;
import fr.upec.cefisi.user.UserDtos.ProfileRequest;
import fr.upec.cefisi.user.UserDtos.UpdateUserRequest;
import fr.upec.cefisi.user.UserDtos.UserAdminDto;
import fr.upec.cefisi.user.UserDtos.UserPageDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Locale;

@Service
public class UserService {

	private static final String SUPER = "SUPER_ADMIN";

	private final AppUserRepository users;
	private final RoleRepository roles;
	private final PasswordEncoder encoder;
	private final PasswordResetService passwordReset;
	private final AuditService audit;
	private final SecureRandom random = new SecureRandom();

	public UserService(AppUserRepository users, RoleRepository roles, PasswordEncoder encoder,
			PasswordResetService passwordReset, AuditService audit) {
		this.users = users;
		this.roles = roles;
		this.encoder = encoder;
		this.passwordReset = passwordReset;
		this.audit = audit;
	}

	@Transactional(readOnly = true)
	public UserPageDto search(String role, String q, int page, int size) {
		String needle = q == null || q.isBlank() ? null
				: "%" + q.trim().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
		Page<AppUser> result = users.search(role != null && role.matches(UserDtos.ROLE) ? role : null, needle,
				PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by("lastName", "firstName")));
		return new UserPageDto(result.getContent().stream().map(UserAdminDto::of).toList(), result.getNumber(),
				result.getSize(), result.getTotalElements(), result.getTotalPages());
	}

	@Transactional
	public UserAdminDto create(CreateUserRequest request, Integer actorId) {
		AppUser actor = actor(actorId);
		Role role = grantableRole(actor, request.role());
		if (users.existsByUsernameIgnoreCase(request.username())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This username is already used");
		}
		if (users.existsByEmailIgnoreCase(request.email())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This e-mail is already used");
		}
		byte[] bytes = new byte[48];
		random.nextBytes(bytes);
		AppUser user = new AppUser(request.username().trim(), request.firstName().trim(), request.lastName().trim(),
				request.email().trim(), encoder.encode(Base64.getEncoder().encodeToString(bytes)), role);
		user.updateProfile(user.getFirstName(), user.getLastName(), blank(request.phone()), blank(request.position()));
		users.save(user);
		audit.record("USER_CREATED", "user", String.valueOf(user.getId()), user.getUsername(), null, snapshot(user));
		passwordReset.requestReset(user.getEmail());
		return UserAdminDto.of(user);
	}

	@Transactional
	public UserAdminDto update(Integer id, UpdateUserRequest request, Integer actorId) {
		AppUser actor = actor(actorId);
		AppUser user = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		if (SUPER.equals(user.getRole().getLabel()) && !SUPER.equals(actor.getRole().getLabel())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only a super admin can edit a super admin");
		}
		boolean self = user.getId().equals(actor.getId());
		boolean roleChanges = !user.getRole().getLabel().equals(request.role());
		if (self && (roleChanges || !request.active())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "You cannot change your own role or deactivate yourself");
		}
		Role role = roleChanges ? grantableRole(actor, request.role()) : user.getRole();
		boolean losesSuper = SUPER.equals(user.getRole().getLabel()) && user.isActive()
				&& (roleChanges || !request.active());
		if (losesSuper && users.countByRoleLabelAndActiveTrue(SUPER) <= 1) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "The last active super admin cannot be demoted or deactivated");
		}
		if (!user.getEmail().equalsIgnoreCase(request.email()) && users.existsByEmailIgnoreCase(request.email())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This e-mail is already used");
		}
		String before = snapshot(user);
		user.updateProfile(request.firstName().trim(), request.lastName().trim(), blank(request.phone()), blank(request.position()));
		user.setEmail(request.email().trim());
		user.setRole(role);
		user.setActive(request.active());
		audit.record("USER_UPDATED", "user", String.valueOf(id), user.getUsername(), before, snapshot(user));
		return UserAdminDto.of(user);
	}

	@Transactional
	public UserAdminDto updateProfile(Integer userId, ProfileRequest request) {
		AppUser user = actor(userId);
		String before = snapshot(user);
		user.updateProfile(request.firstName().trim(), request.lastName().trim(), blank(request.phone()), blank(request.position()));
		audit.record("PROFILE_UPDATED", "user", String.valueOf(userId), user.getUsername(), before, snapshot(user));
		return UserAdminDto.of(user);
	}

	/** An admin never hands out a role above their own: only a super admin creates or promotes to SUPER_ADMIN. */
	private Role grantableRole(AppUser actor, String label) {
		if (SUPER.equals(label) && !SUPER.equals(actor.getRole().getLabel())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only a super admin can grant the super admin role");
		}
		return roles.findByLabel(label).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown role"));
	}

	private AppUser actor(Integer id) {
		return users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account unavailable"));
	}

	private static String blank(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}

	/** Never the password hash. */
	private static String snapshot(AppUser u) {
		return "{\"username\":\"" + u.getUsername() + "\",\"role\":\"" + u.getRole().getLabel() + "\",\"active\":"
				+ u.isActive() + ",\"email\":\"" + u.getEmail() + "\"}";
	}
}
