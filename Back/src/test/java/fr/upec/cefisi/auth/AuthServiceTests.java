package fr.upec.cefisi.auth;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.common.TooManyAttemptsException;
import fr.upec.cefisi.role.Role;
import fr.upec.cefisi.setting.SettingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthServiceTests {

	private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-12-08T10:00:00Z"), ZoneOffset.UTC);
	private static final LocalDateTime NOW = LocalDateTime.now(CLOCK);

	@Mock
	private AppUserRepository users;
	@Mock
	private LoginLogRepository logs;
	@Mock
	private PasswordEncoder encoder;
	@Mock
	private JwtService jwt;
	@Mock
	private SettingService settings;
	@Mock
	private AuditService audit;

	private AuthService service;
	private AppUser user;

	@BeforeEach
	void setUp() {
		when(encoder.encode(anyString())).thenReturn("dummy-hash");
		when(settings.getInt(anyString(), anyInt())).thenAnswer(i -> i.getArgument(1));
		service = new AuthService(users, logs, encoder, jwt, settings, audit, CLOCK, 5, 15, 15);
		user = new AppUser("jdoe", "Jane", "Doe", "jane@cefisi.test", "hash", new Role("TEACHER"));
		ReflectionTestUtils.setField(user, "id", 7);
		when(users.findByUsernameIgnoreCaseOrEmailIgnoreCase(anyString(), anyString())).thenReturn(Optional.empty());
		when(users.findByUsernameIgnoreCaseOrEmailIgnoreCase(eq("jdoe"), anyString())).thenReturn(Optional.of(user));
		when(jwt.issue(user)).thenReturn("token");
	}

	@Test
	void successfulLoginIsLoggedAndReturnsAToken() {
		when(encoder.matches("secret", "hash")).thenReturn(true);

		AuthService.LoginResult result = service.login("jdoe", "secret", "1.2.3.4");

		assertEquals("token", result.token());
		ArgumentCaptor<LoginLog> log = ArgumentCaptor.forClass(LoginLog.class);
		verify(logs).save(log.capture());
		assertEquals(LoginLog.SUCCESS, log.getValue().getResult());
	}

	@Test
	void unknownAccountAndWrongPasswordGiveTheSameError() {
		when(encoder.matches(anyString(), eq("hash"))).thenReturn(false);

		ResponseStatusException unknown = assertThrows(ResponseStatusException.class,
				() -> service.login("nobody", "x", "1.2.3.4"));
		ResponseStatusException wrong = assertThrows(ResponseStatusException.class,
				() -> service.login("jdoe", "x", "1.2.3.4"));

		assertEquals(HttpStatus.UNAUTHORIZED, unknown.getStatusCode());
		assertEquals(unknown.getStatusCode(), wrong.getStatusCode());
		assertEquals(unknown.getReason(), wrong.getReason());
		verify(encoder).matches("x", "dummy-hash");
	}

	@Test
	void inactiveAccountIsRefusedEvenWithTheRightPassword() {
		user.setActive(false);
		when(encoder.matches("secret", "hash")).thenReturn(true);

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> service.login("jdoe", "secret", "1.2.3.4"));

		assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
		verify(jwt, never()).issue(any());
	}

	@Test
	void theFailureReachingTheThresholdLocksTheAccount() {
		when(encoder.matches(anyString(), eq("hash"))).thenReturn(false);
		when(logs.countFailuresSince(eq(user), any())).thenReturn(4L);

		TooManyAttemptsException error = assertThrows(TooManyAttemptsException.class,
				() -> service.login("jdoe", "x", "1.2.3.4"));

		assertEquals(15 * 60, error.getRetryAfterSeconds());
		ArgumentCaptor<LoginLog> log = ArgumentCaptor.forClass(LoginLog.class);
		verify(logs).save(log.capture());
		assertTrue(log.getValue().isBlocked());
	}

	@Test
	void anAttemptBelowTheThresholdIsNotBlocked() {
		when(encoder.matches(anyString(), eq("hash"))).thenReturn(false);
		when(logs.countFailuresSince(eq(user), any())).thenReturn(2L);

		assertThrows(ResponseStatusException.class, () -> service.login("jdoe", "x", "1.2.3.4"));

		ArgumentCaptor<LoginLog> log = ArgumentCaptor.forClass(LoginLog.class);
		verify(logs).save(log.capture());
		assertEquals(false, log.getValue().isBlocked());
	}

	@Test
	void aLockedAccountIsRefusedWithTheRemainingTimeWithoutCheckingThePassword() {
		when(logs.latestBlocked(user)).thenReturn(NOW.minusMinutes(5));

		TooManyAttemptsException error = assertThrows(TooManyAttemptsException.class,
				() -> service.login("jdoe", "secret", "1.2.3.4"));

		assertEquals(10 * 60 + 1, error.getRetryAfterSeconds());
		verify(encoder, never()).matches("secret", "hash");
	}

	@Test
	void theLockoutEndsAfterTheConfiguredDuration() {
		when(logs.latestBlocked(user)).thenReturn(NOW.minusMinutes(16));
		when(encoder.matches("secret", "hash")).thenReturn(true);

		assertEquals("token", service.login("jdoe", "secret", "1.2.3.4").token());
	}

	@Test
	void anUnlockAfterTheLockoutAllowsLoginAgain() {
		when(logs.latestBlocked(user)).thenReturn(NOW.minusMinutes(2));
		when(logs.latestReset(user)).thenReturn(NOW.minusMinutes(1));
		when(encoder.matches("secret", "hash")).thenReturn(true);

		assertEquals("token", service.login("jdoe", "secret", "1.2.3.4").token());
	}

	@Test
	void unlockRecordsAnUnlockAndAnAuditEntry() {
		when(users.findById(7)).thenReturn(Optional.of(user));

		service.unlock(7, "1.2.3.4");

		ArgumentCaptor<LoginLog> log = ArgumentCaptor.forClass(LoginLog.class);
		verify(logs).save(log.capture());
		assertEquals(LoginLog.UNLOCK, log.getValue().getResult());
		verify(audit).record(eq("USER_UNLOCKED"), eq("user"), eq("7"), anyString());
	}

	@Test
	void unlockOfAnUnknownUserIsNotFound() {
		when(users.findById(99)).thenReturn(Optional.empty());

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> service.unlock(99, "1.2.3.4"));

		assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
	}
}
