package fr.upec.cefisi.auth;

import fr.upec.cefisi.role.Role;
import fr.upec.cefisi.role.RoleRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PasswordResetTests {

	private static final String OLD_PASSWORD = "Old-Password-Value-1";
	private static final String NEW_PASSWORD = "Brand-New-Passw0rd";

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private RoleRepository roles;
	@Autowired
	private AppUserRepository users;
	@Autowired
	private PasswordResetTokenRepository tokens;
	@Autowired
	private PasswordEncoder encoder;
	@MockitoBean
	private ResetMailer mailer;

	private AppUser user;

	@BeforeEach
	void setUp() {
		Role student = roles.save(new Role("STUDENT"));
		user = users.save(new AppUser("lea", "Lea", "Martin", "lea@cefisi.test", encoder.encode(OLD_PASSWORD), student));
	}

	private void forgot(String email) throws Exception {
		mockMvc.perform(withCsrf(post("/api/auth/forgot-password")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"email\":\"" + email + "\"}")).andExpect(status().isNoContent());
	}

	private int reset(String token, String password) throws Exception {
		return mockMvc.perform(withCsrf(post("/api/auth/reset-password")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"token\":\"" + token + "\",\"password\":\"" + password + "\"}")).andReturn().getResponse()
				.getStatus();
	}

	private String sentToken() {
		ArgumentCaptor<String> link = ArgumentCaptor.forClass(String.class);
		verify(mailer).sendResetLink(any(AppUser.class), link.capture());
		return link.getValue().substring(link.getValue().indexOf("token=") + 6);
	}

	@Test
	void knownAndUnknownAddressesGetTheSameAnswer() throws Exception {
		forgot("nobody@cefisi.test");
		verify(mailer, never()).sendResetLink(any(), anyString());
		forgot("lea@cefisi.test");
		sentToken();
	}

	@Test
	void forgotPasswordRejectsAMalformedEmail() throws Exception {
		mockMvc.perform(withCsrf(post("/api/auth/forgot-password")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"email\":\"not-an-email\"}")).andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fields.email").exists());
	}

	@Test
	void theTokenIsStoredHashedAndWorksOnceThenLogsInWithTheNewPassword() throws Exception {
		forgot("lea@cefisi.test");
		String token = sentToken();

		assertTrue(tokens.findByTokenHash(token).isEmpty(), "the clear token must not be stored");
		assertEquals(204, reset(token, NEW_PASSWORD));
		assertTrue(encoder.matches(NEW_PASSWORD, user.getPasswordHash()));
		assertFalse(encoder.matches(OLD_PASSWORD, user.getPasswordHash()));

		assertEquals(400, reset(token, "Another-Passw0rd-2"), "a used token is refused");

		mockMvc.perform(withCsrf(post("/api/auth/login")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"identifier\":\"lea\",\"password\":\"" + NEW_PASSWORD + "\"}")).andExpect(status().isOk());
	}

	@Test
	void weakPasswordIsRefusedAndKeepsTheTokenUsable() throws Exception {
		forgot("lea@cefisi.test");
		String token = sentToken();

		assertEquals(400, reset(token, "short"));
		assertEquals(400, reset(token, "alllowercase123456"));
		assertEquals(204, reset(token, NEW_PASSWORD));
	}

	@Test
	void unknownTokenIsRefused() throws Exception {
		assertEquals(400, reset("does-not-exist", NEW_PASSWORD));
	}

	@Test
	void expiredTokenIsRefused() throws Exception {
		String token = "expired-token-value";
		tokens.save(new PasswordResetToken(PasswordResetService.hash(token), LocalDateTime.now().minusMinutes(1), user));

		assertEquals(400, reset(token, NEW_PASSWORD));
		assertTrue(encoder.matches(OLD_PASSWORD, user.getPasswordHash()));
	}

	@Test
	void aNewRequestCancelsThePreviousLink() throws Exception {
		forgot("lea@cefisi.test");
		forgot("lea@cefisi.test");
		ArgumentCaptor<String> links = ArgumentCaptor.forClass(String.class);
		verify(mailer, org.mockito.Mockito.times(2)).sendResetLink(any(AppUser.class), links.capture());
		String first = links.getAllValues().get(0).substring(links.getAllValues().get(0).indexOf("token=") + 6);
		String second = links.getAllValues().get(1).substring(links.getAllValues().get(1).indexOf("token=") + 6);

		assertEquals(400, reset(first, NEW_PASSWORD));
		assertEquals(204, reset(second, NEW_PASSWORD));
	}

	@Test
	void resetWithoutCsrfIsForbidden() throws Exception {
		mockMvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON)
				.content("{\"token\":\"x\",\"password\":\"" + NEW_PASSWORD + "\"}")).andExpect(status().isForbidden());
	}
}
