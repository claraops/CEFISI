package fr.upec.cefisi.auth;

import fr.upec.cefisi.audit.AuditService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class PasswordResetService {

	static final String INVALID_TOKEN = "Invalid or expired token";
	static final String WEAK_PASSWORD = "Password must have at least 12 characters, with a lowercase letter, "
			+ "an uppercase letter and a digit";
	static final long TOKEN_LIFETIME_HOURS = 1;

	private final AppUserRepository users;
	private final PasswordResetTokenRepository tokens;
	private final LoginLogRepository logs;
	private final PasswordEncoder encoder;
	private final ResetMailer mailer;
	private final AuditService audit;
	private final Clock clock;
	private final String publicUrl;
	private final SecureRandom random = new SecureRandom();

	public PasswordResetService(AppUserRepository users, PasswordResetTokenRepository tokens, LoginLogRepository logs,
			PasswordEncoder encoder, ResetMailer mailer, AuditService audit, Clock clock,
			@Value("${app.public-url:http://localhost:8081}") String publicUrl) {
		this.users = users;
		this.tokens = tokens;
		this.logs = logs;
		this.encoder = encoder;
		this.mailer = mailer;
		this.audit = audit;
		this.clock = clock;
		this.publicUrl = publicUrl;
	}

	/** Always returns normally: the caller cannot tell whether the address belongs to an account. */
	@Transactional
	public void requestReset(String email) {
		AppUser user = users.findByUsernameIgnoreCaseOrEmailIgnoreCase(email.trim(), email.trim()).orElse(null);
		if (user == null || !user.isActive()) {
			return;
		}
		LocalDateTime now = LocalDateTime.now(clock);
		// a new request cancels the links sent before it
		tokens.findByUserAndUsedAtIsNull(user).forEach(t -> t.markUsed(now));
		byte[] bytes = new byte[32];
		random.nextBytes(bytes);
		String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
		tokens.save(new PasswordResetToken(hash(token), now.plusHours(TOKEN_LIFETIME_HOURS), user));
		audit.recordAs(String.valueOf(user.getId()), "PASSWORD_RESET_REQUESTED", "user", String.valueOf(user.getId()),
				user.getUsername());
		mailer.sendResetLink(user, publicUrl + "/admin/reinitialiser-mot-de-passe?token=" + token);
	}

	@Transactional(noRollbackFor = ResponseStatusException.class)
	public void reset(String token, String password) {
		LocalDateTime now = LocalDateTime.now(clock);
		PasswordResetToken stored = tokens.findByTokenHash(hash(token)).filter(t -> t.isUsable(now))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, INVALID_TOKEN));
		if (!isStrong(password)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, WEAK_PASSWORD);
		}
		AppUser user = stored.getUser();
		user.setPasswordHash(encoder.encode(password));
		stored.markUsed(now);
		// a successful reset also lifts a lockout: the owner proved access to the mailbox
		logs.save(new LoginLog("reset", now, LoginLog.UNLOCK, false, user));
		audit.recordAs(String.valueOf(user.getId()), "PASSWORD_RESET", "user", String.valueOf(user.getId()), user.getUsername());
	}

	public static boolean isStrong(String password) {
		return password.length() >= 12 && password.length() <= 128 && password.chars().anyMatch(Character::isLowerCase)
				&& password.chars().anyMatch(Character::isUpperCase) && password.chars().anyMatch(Character::isDigit);
	}

	static String hash(String token) {
		try {
			return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
		} catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException(e);
		}
	}
}
