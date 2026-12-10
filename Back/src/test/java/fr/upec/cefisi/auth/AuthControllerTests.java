package fr.upec.cefisi.auth;

import fr.upec.cefisi.role.Permission;
import fr.upec.cefisi.role.PermissionRepository;
import fr.upec.cefisi.role.Role;
import fr.upec.cefisi.role.RoleRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Real security chain: JWT in an HttpOnly cookie, CSRF double-submit, roles taken from the token. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthControllerTests {

	private static final String PASSWORD = "Correct-Horse-Battery-9";

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private RoleRepository roles;
	@Autowired
	private PermissionRepository permissions;
	@Autowired
	private AppUserRepository users;
	@Autowired
	private PasswordEncoder encoder;
	@Autowired
	private fr.upec.cefisi.audit.AuditLogRepository auditLogs;
	@Autowired
	private JwtEncoder jwtEncoder;
	@Autowired
	private fr.upec.cefisi.setting.SettingRepository settingRepository;

	private Integer teacherRoleId;
	private Integer teacherUserId;

	@BeforeEach
	void setUp() {
		permissions.save(new Permission("DOCUMENTS:V", "View course documents"));
		Role superAdmin = roles.save(new Role("SUPER_ADMIN"));
		Role admin = roles.save(new Role("ADMIN"));
		Role teacher = roles.save(new Role("TEACHER"));
		teacherRoleId = teacher.getId();
		users.save(new AppUser("root", "Root", "Admin", "root@cefisi.test", encoder.encode(PASSWORD), superAdmin));
		users.save(new AppUser("boss", "Bo", "Ss", "boss@cefisi.test", encoder.encode(PASSWORD), admin));
		teacherUserId = users.save(new AppUser("teach", "Te", "Ach", "teach@cefisi.test", encoder.encode(PASSWORD), teacher))
				.getId();
	}

	private MvcResult login(String identifier, String password) throws Exception {
		return mockMvc.perform(withCsrf(post("/api/auth/login")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"identifier\":\"" + identifier + "\",\"password\":\"" + password + "\"}")).andReturn();
	}

	private Cookie tokenOf(String identifier) throws Exception {
		MvcResult result = login(identifier, PASSWORD);
		Cookie cookie = result.getResponse().getCookie("CEFISI_TOKEN");
		assertNotNull(cookie);
		return cookie;
	}

	@Test
	void csrfEndpointSetsTheReadableXsrfCookie() throws Exception {
		mockMvc.perform(get("/api/auth/csrf")).andExpect(status().isNoContent())
				.andExpect(header().string(HttpHeaders.SET_COOKIE, org.hamcrest.Matchers.allOf(
						org.hamcrest.Matchers.startsWith("XSRF-TOKEN="),
						org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("HttpOnly")))));
	}

	@Test
	void loginWithoutCsrfTokenIsForbidden() throws Exception {
		mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
				.content("{\"identifier\":\"root\",\"password\":\"" + PASSWORD + "\"}"))
				.andExpect(status().isForbidden());
	}

	@Test
	void loginSetsAnHttpOnlyStrictCookieAndNeverReturnsTheToken() throws Exception {
		MvcResult result = mockMvc.perform(withCsrf(post("/api/auth/login")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"identifier\":\"root@cefisi.test\",\"password\":\"" + PASSWORD + "\"}"))
				.andExpect(status().isOk())
				.andExpect(cookie().httpOnly("CEFISI_TOKEN", true))
				.andExpect(jsonPath("$.role").value("SUPER_ADMIN"))
				.andExpect(jsonPath("$.token").doesNotExist())
				.andExpect(jsonPath("$.password").doesNotExist())
				.andReturn();
		String setCookie = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
		assertTrue(setCookie.contains("SameSite=Strict"));
		assertTrue(setCookie.contains("Path=/api"));
	}

	private java.util.List<String> auditActions() {
		return auditLogs.findAll().stream().map(fr.upec.cefisi.audit.AuditLog::getAction).toList();
	}

	@Test
	void loginsAreAuditedWithoutAnyPassword() throws Exception {
		login("root", PASSWORD);
		login("root", "wrong-password");
		login("nobody", PASSWORD);

		org.junit.jupiter.api.Assertions.assertEquals(java.util.List.of("LOGIN_SUCCEEDED", "LOGIN_FAILED", "LOGIN_FAILED"),
				auditActions());
		auditLogs.findAll().forEach(entry -> {
			assertFalse(String.valueOf(entry.getDetail()).contains(PASSWORD));
			assertFalse(String.valueOf(entry.getDetail()).contains("wrong-password"));
		});
	}

	@Test
	void unknownAccountAndWrongPasswordLookIdentical() throws Exception {
		String unknown = login("nobody", PASSWORD).getResponse().getContentAsString();
		MvcResult wrong = login("root", "wrong-password");
		assertTrue(unknown.contains("\"status\":401"));
		assertTrue(unknown.contains("Invalid credentials"));
		assertTrue(wrong.getResponse().getContentAsString().contains("Invalid credentials"));
		assertFalse(wrong.getResponse().containsHeader(HttpHeaders.SET_COOKIE));
	}

	@Test
	void fiveFailuresLockTheAccountAndAnAdminCanUnlockIt() throws Exception {
		for (int i = 0; i < 4; i++) {
			assertTrue(login("teach", "bad").getResponse().getStatus() == 401);
		}
		MvcResult locking = login("teach", "bad");
		assertTrue(locking.getResponse().getStatus() == 429);
		assertTrue(locking.getResponse().getContentAsString().contains("retryAfterSeconds"));

		MvcResult stillLocked = login("teach", PASSWORD);
		assertTrue(stillLocked.getResponse().getStatus() == 429);
		assertNotNull(stillLocked.getResponse().getHeader(HttpHeaders.RETRY_AFTER));

		Cookie admin = tokenOf("boss");
		mockMvc.perform(withCsrf(post("/api/admin/users/{id}/unlock", teacherUserId)).cookie(admin))
				.andExpect(status().isNoContent());

		assertTrue(login("teach", PASSWORD).getResponse().getStatus() == 200);
	}

	@Test
	void superAdminSeesTheLockedAccountUntilItIsUnlocked() throws Exception {
		for (int i = 0; i < 5; i++) {
			login("teach", "bad");
		}
		Cookie root = tokenOf("root");
		mockMvc.perform(get("/api/admin/security/blocked-logins").cookie(root)).andExpect(status().isOk())
				.andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].username").value("teach"))
				.andExpect(jsonPath("$[0].ipAddress").exists());

		mockMvc.perform(withCsrf(post("/api/admin/users/{id}/unlock", teacherUserId)).cookie(root))
				.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/admin/security/blocked-logins").cookie(root))
				.andExpect(jsonPath("$.length()").value(0));
	}

	@Test
	void loweringTheThresholdInTheSettingsAppliesToTheNextAttempt() throws Exception {
		settingRepository.save(new fr.upec.cefisi.setting.Setting("login.max-failures", "2"));

		assertTrue(login("teach", "bad").getResponse().getStatus() == 401);
		assertTrue(login("teach", "bad").getResponse().getStatus() == 429);
	}

	@Test
	void unlockIsRefusedToATeacher() throws Exception {
		mockMvc.perform(withCsrf(post("/api/admin/users/{id}/unlock", teacherUserId)).cookie(tokenOf("teach")))
				.andExpect(status().isForbidden());
	}

	@Test
	void meReturnsTheAuthenticatedUser() throws Exception {
		mockMvc.perform(get("/api/me").cookie(tokenOf("teach"))).andExpect(status().isOk())
				.andExpect(jsonPath("$.username").value("teach")).andExpect(jsonPath("$.role").value("TEACHER"));
	}

	@Test
	void withoutTheCookieTheApiAnswersAJsonUnauthorized() throws Exception {
		mockMvc.perform(get("/api/me")).andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.status").value(401)).andExpect(jsonPath("$.path").value("/api/me"));
	}

	@Test
	void aTamperedTokenIsRejected() throws Exception {
		mockMvc.perform(get("/api/me").cookie(new Cookie("CEFISI_TOKEN", "not.a.jwt")))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void anExpiredTokenIsRejected() throws Exception {
		Instant past = Instant.now().minusSeconds(3600);
		JwtClaimsSet claims = JwtClaimsSet.builder().subject(String.valueOf(teacherUserId)).claim("role", "TEACHER")
				.issuedAt(past.minusSeconds(60)).expiresAt(past).build();
		String token = jwtEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS512).build(), claims))
				.getTokenValue();

		mockMvc.perform(get("/api/me").cookie(new Cookie("CEFISI_TOKEN", token))).andExpect(status().isUnauthorized());
	}

	@Test
	void aStaleCookieDoesNotBlockTheLoginRoute() throws Exception {
		mockMvc.perform(withCsrf(post("/api/auth/login")).cookie(new Cookie("CEFISI_TOKEN", "stale"))
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"identifier\":\"root\",\"password\":\"" + PASSWORD + "\"}")).andExpect(status().isOk());
	}

	@Test
	void logoutClearsTheCookieAndNeedsTheCsrfHeaderMatchingTheCookie() throws Exception {
		Cookie token = tokenOf("root");
		mockMvc.perform(post("/api/auth/logout").cookie(token)).andExpect(status().isForbidden());
		mockMvc.perform(post("/api/auth/logout").cookie(token, new Cookie("XSRF-TOKEN", "abc"))
				.header("X-XSRF-TOKEN", "different")).andExpect(status().isForbidden());

		mockMvc.perform(withCsrf(post("/api/auth/logout")).cookie(token)).andExpect(status().isNoContent())
				.andExpect(header().string(HttpHeaders.SET_COOKIE, org.hamcrest.Matchers.containsString("Max-Age=0")));
	}

	@Test
	void theRoleInTheTokenDrivesTheRoleEndpoints() throws Exception {
		Cookie superAdmin = tokenOf("root");
		Cookie admin = tokenOf("boss");
		Cookie teacher = tokenOf("teach");
		String body = "{\"permissions\":[\"DOCUMENTS:V\"]}";

		mockMvc.perform(get("/api/admin/roles").cookie(teacher)).andExpect(status().isForbidden());
		mockMvc.perform(get("/api/admin/roles").cookie(admin)).andExpect(status().isOk());
		mockMvc.perform(withCsrf(put("/api/admin/roles/{id}/permissions", teacherRoleId)).cookie(admin)
				.contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(put("/api/admin/roles/{id}/permissions", teacherRoleId)).cookie(superAdmin)
				.contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
	}
}
