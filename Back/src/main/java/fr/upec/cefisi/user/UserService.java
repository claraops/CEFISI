package fr.upec.cefisi.user;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.auth.AppUserRepository;
import fr.upec.cefisi.auth.PasswordResetService;
import fr.upec.cefisi.role.Role;
import fr.upec.cefisi.role.RoleRepository;
import fr.upec.cefisi.common.TooManyAttemptsException;
import fr.upec.cefisi.training.FolderRepository;
import fr.upec.cefisi.user.UserDtos.CreateUserRequest;
import fr.upec.cefisi.user.UserDtos.MyProfileDto;
import fr.upec.cefisi.user.UserDtos.TrainingRefDto;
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

	private final EnrollmentService enrollmentService;
	private final FolderRepository folders;
	private final java.time.Clock clock;
	private final fr.upec.cefisi.auth.LoginLogRepository logs;
	private final fr.upec.cefisi.setting.SettingService settings;
	private final java.util.Map<Integer, java.util.ArrayDeque<java.time.Instant>> passwordFailures = new java.util.concurrent.ConcurrentHashMap<>();

	public UserService(AppUserRepository users, RoleRepository roles, PasswordEncoder encoder,
			PasswordResetService passwordReset, AuditService audit, EnrollmentService enrollmentService,
			FolderRepository folders, java.time.Clock clock, fr.upec.cefisi.auth.LoginLogRepository logs,
			fr.upec.cefisi.setting.SettingService settings) {
		this.logs = logs;
		this.settings = settings;
		this.enrollmentService = enrollmentService;
		this.folders = folders;
		this.clock = clock;
		this.users = users;
		this.roles = roles;
		this.encoder = encoder;
		this.passwordReset = passwordReset;
		this.audit = audit;
	}

	@Transactional(readOnly = true)
	public UserPageDto search(String role, String q, boolean blockedOnly, int page, int size) {
		java.util.Set<Integer> blockedIds = blockedIds();
		String needle = q == null || q.isBlank() ? null
				: "%" + q.trim().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
		Page<AppUser> result = users.search(role != null && role.matches(UserDtos.ROLE) ? role : null, needle,
				blockedOnly, blockedOnly && !blockedIds.isEmpty() ? blockedIds : java.util.Set.of(-1),
				PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by("lastName", "firstName")));
		return new UserPageDto(result.getContent().stream().map(u -> UserAdminDto.of(u, blockedIds.contains(u.getId()))).toList(), result.getNumber(),
				result.getSize(), result.getTotalElements(), result.getTotalPages());
	}

	/** Accounts locked right now, as the security page computes them. */
	private java.util.Set<Integer> blockedIds() {
		int minutes = settings.getInt("login.lockout-minutes", 15);
		return logs.currentlyBlocked(java.time.LocalDateTime.now(clock).minusMinutes(minutes)).stream()
				.map(l -> l.getUser().getId()).collect(java.util.stream.Collectors.toSet());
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
		boolean self = user.getId().equals(actor.getId());
		boolean adminLevel = SUPER.equals(user.getRole().getLabel()) || "ADMIN".equals(user.getRole().getLabel());
		if (adminLevel && !self && !SUPER.equals(actor.getRole().getLabel())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only a super admin can manage administrators");
		}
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

	@Transactional(readOnly = true)
	public MyProfileDto myProfile(Integer userId) {
		AppUser user = actor(userId);
		String role = user.getRole().getLabel();
		var enrollments = "STUDENT".equals(role) ? enrollmentService.ofUser(userId) : java.util.List.<UserDtos.EnrollmentDto>of();
		var taught = "TEACHER".equals(role)
				? folders.trainingsOf(userId).stream().map(t -> new TrainingRefDto(t.getId(), t.getSlug(), t.getTitle())).toList()
				: java.util.List.<TrainingRefDto>of();
		return new MyProfileDto(UserAdminDto.of(user), enrollments, taught);
	}

	/** Old password required; 5 wrong attempts in 15 minutes block the change (shortcut: in memory, per instance). */
	@Transactional
	public void changePassword(Integer userId, String current, String next) {
		AppUser user = actor(userId);
		java.time.Instant now = clock.instant();
		var failures = passwordFailures.computeIfAbsent(userId, k -> new java.util.ArrayDeque<>());
		synchronized (failures) {
			while (!failures.isEmpty() && failures.peekFirst().isBefore(now.minus(java.time.Duration.ofMinutes(15)))) {
				failures.pollFirst();
			}
			if (failures.size() >= 5) {
				throw new TooManyAttemptsException("Too many wrong passwords, try again later",
						java.time.Duration.between(now, failures.peekFirst().plus(java.time.Duration.ofMinutes(15))).toSeconds() + 1);
			}
			if (!encoder.matches(current, user.getPasswordHash())) {
				failures.addLast(now);
				audit.record("PASSWORD_CHANGE_REFUSED", "user", String.valueOf(userId), user.getUsername());
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The current password is incorrect");
			}
			failures.clear();
		}
		if (!PasswordResetService.isStrong(next)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The new password does not meet the policy");
		}
		if (current.equals(next)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The new password must differ from the current one");
		}
		user.setPasswordHash(encoder.encode(next));
		audit.record("PASSWORD_CHANGED", "user", String.valueOf(userId), user.getUsername());
	}

	/** An admin never hands out a role above their own: only a super admin creates or promotes to SUPER_ADMIN. */
	private Role grantableRole(AppUser actor, String label) {
		if ((SUPER.equals(label) || "ADMIN".equals(label)) && !SUPER.equals(actor.getRole().getLabel())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only a super admin can grant the admin roles");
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
