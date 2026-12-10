package fr.upec.cefisi.auth;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.common.TooManyAttemptsException;
import fr.upec.cefisi.setting.SettingService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;

@Service
public class AuthService {

	static final String INVALID_CREDENTIALS = "Invalid credentials";

	private final AppUserRepository users;
	private final LoginLogRepository logs;
	private final PasswordEncoder encoder;
	private final JwtService jwt;
	private final SettingService settings;
	private final AuditService audit;
	private final Clock clock;
	private final int defaultMaxFailures;
	private final int defaultWindowMinutes;
	private final int defaultLockoutMinutes;
	/** Hash checked when the account does not exist, so both cases take the same time. */
	private final String dummyHash;

	public AuthService(AppUserRepository users, LoginLogRepository logs, PasswordEncoder encoder, JwtService jwt,
			SettingService settings, AuditService audit, Clock clock,
			@Value("${login.max-failures:5}") int defaultMaxFailures,
			@Value("${login.failure-window-minutes:15}") int defaultWindowMinutes,
			@Value("${login.lockout-minutes:15}") int defaultLockoutMinutes) {
		this.users = users;
		this.logs = logs;
		this.encoder = encoder;
		this.jwt = jwt;
		this.settings = settings;
		this.audit = audit;
		this.clock = clock;
		this.defaultMaxFailures = defaultMaxFailures;
		this.defaultWindowMinutes = defaultWindowMinutes;
		this.defaultLockoutMinutes = defaultLockoutMinutes;
		this.dummyHash = encoder.encode("not-a-real-password");
	}

	public record LoginResult(AppUser user, String token) {
	}

	@Transactional(noRollbackFor = { TooManyAttemptsException.class, ResponseStatusException.class })
	public LoginResult login(String identifier, String password, String ip) {
		LocalDateTime now = LocalDateTime.now(clock);
		AppUser user = users.findByUsernameIgnoreCaseOrEmailIgnoreCase(identifier.trim(), identifier.trim())
				.orElse(null);
		if (user == null) {
			encoder.matches(password, dummyHash);
			logs.save(new LoginLog(ip, now, LoginLog.FAILURE, false, null));
			audit.recordAs("anonymous", "LOGIN_FAILED", "user", "-", "unknown account, ip " + ip);
			throw invalid();
		}

		int lockoutMinutes = settings.getInt("login.lockout-minutes", defaultLockoutMinutes);
		LocalDateTime lastBlocked = logs.latestBlocked(user);
		LocalDateTime lastReset = logs.latestReset(user);
		if (lastBlocked != null && (lastReset == null || lastBlocked.isAfter(lastReset))) {
			LocalDateTime until = lastBlocked.plusMinutes(lockoutMinutes);
			if (until.isAfter(now)) {
				audit.recordAs(actorOf(user), "LOGIN_REFUSED_LOCKED", "user", String.valueOf(user.getId()), "ip " + ip);
				throw new TooManyAttemptsException(Duration.between(now, until).toSeconds() + 1);
			}
		}

		boolean valid = encoder.matches(password, user.getPasswordHash());
		if (!valid || !user.isActive()) {
			return fail(user, ip, now, lastBlocked, lastReset, lockoutMinutes);
		}

		logs.save(new LoginLog(ip, now, LoginLog.SUCCESS, false, user));
		user.setLastLoginAt(now);
		audit.recordAs(actorOf(user), "LOGIN_SUCCEEDED", "user", String.valueOf(user.getId()), "ip " + ip);
		return new LoginResult(user, jwt.issue(user));
	}

	private LoginResult fail(AppUser user, String ip, LocalDateTime now, LocalDateTime lastBlocked,
			LocalDateTime lastReset, int lockoutMinutes) {
		int max = settings.getInt("login.max-failures", defaultMaxFailures);
		int windowMinutes = settings.getInt("login.failure-window-minutes", defaultWindowMinutes);
		LocalDateTime since = now.minusMinutes(windowMinutes);
		if (lastReset != null && lastReset.isAfter(since)) {
			since = lastReset;
		}
		if (lastBlocked != null && lastBlocked.isAfter(since)) {
			since = lastBlocked;
		}
		boolean blocked = logs.countFailuresSince(user, since) + 1 >= max;
		logs.save(new LoginLog(ip, now, LoginLog.FAILURE, blocked, user));
		audit.recordAs(actorOf(user), blocked ? "ACCOUNT_LOCKED" : "LOGIN_FAILED", "user", String.valueOf(user.getId()),
				"ip " + ip);
		if (blocked) {
			throw new TooManyAttemptsException(Duration.ofMinutes(lockoutMinutes).toSeconds());
		}
		throw invalid();
	}

	/** Admin action (F10): lifts the lockout and restarts the failure count. */
	@Transactional
	public void unlock(Integer userId, String ip) {
		AppUser user = users.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		logs.save(new LoginLog(ip, LocalDateTime.now(clock), LoginLog.UNLOCK, false, user));
		audit.record("USER_UNLOCKED", "user", String.valueOf(user.getId()), user.getUsername());
	}

	/** Accounts locked now, with the IP of the failure that locked them (F10). */
	@Transactional(readOnly = true)
	public java.util.List<AuthDtos.BlockedLoginDto> blockedLogins() {
		int lockoutMinutes = settings.getInt("login.lockout-minutes", defaultLockoutMinutes);
		LocalDateTime now = LocalDateTime.now(clock);
		return logs.currentlyBlocked(now.minusMinutes(lockoutMinutes)).stream()
				.map(l -> new AuthDtos.BlockedLoginDto(l.getUser().getId(), l.getUser().getUsername(),
						l.getIpAddress(), l.getLoggedAt(), l.getLoggedAt().plusMinutes(lockoutMinutes)))
				.toList();
	}

	public void logout(String userId) {
		audit.recordAs(userId, "LOGOUT", "user", userId, null);
	}

	static String actorOf(AppUser user) {
		return String.valueOf(user.getId());
	}

	private static ResponseStatusException invalid() {
		return new ResponseStatusException(HttpStatus.UNAUTHORIZED, INVALID_CREDENTIALS);
	}
}
