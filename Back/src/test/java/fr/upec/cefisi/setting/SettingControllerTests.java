package fr.upec.cefisi.setting;

import fr.upec.cefisi.audit.AuditLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SettingControllerTests {

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private SettingService settings;
	@Autowired
	private AuditLogRepository auditLogs;

	private MockHttpServletRequestBuilder update(String key, String value) {
		return withCsrf(put("/api/admin/settings/{key}", key)).contentType(MediaType.APPLICATION_JSON)
				.content("{\"value\":\"" + value.replace("\"", "\\\"") + "\"}");
	}

	@Test
	void listWithoutAuthenticationIsUnauthorized() throws Exception {
		mockMvc.perform(get("/api/admin/settings")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminIsRefused() throws Exception {
		mockMvc.perform(get("/api/admin/settings")).andExpect(status().isForbidden());
		mockMvc.perform(update("login.max-failures", "3")).andExpect(status().isForbidden());
		mockMvc.perform(get("/api/admin/security/blocked-logins")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherIsRefused() throws Exception {
		mockMvc.perform(get("/api/admin/settings")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void superAdminSeesEverySettingWithItsDefault() throws Exception {
		mockMvc.perform(get("/api/admin/settings")).andExpect(status().isOk())
				.andExpect(jsonPath("$.settings.length()").value(20))
				.andExpect(jsonPath("$.uploadCeilingMb").value(25))
				.andExpect(jsonPath("$.settings[?(@.key=='login.max-failures')].value").value("5"))
				.andExpect(jsonPath("$.settings[?(@.key=='upload.max-file-size-mb')].max").value(25));
	}

	@Test
	@WithMockUser(username = "root", roles = "SUPER_ADMIN")
	void updateOverridesTheDefaultAndIsAudited() throws Exception {
		mockMvc.perform(update("login.max-failures", "3")).andExpect(status().isOk())
				.andExpect(jsonPath("$.value").value("3"));

		assertEquals(3, settings.getInt("login.max-failures", 5));
		assertEquals(1, auditLogs.count());
		assertEquals("root", auditLogs.findAll().get(0).getActor());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void unknownKeyIsNotFound() throws Exception {
		mockMvc.perform(update("nope", "1")).andExpect(status().isNotFound());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void invalidValuesAreRejected() throws Exception {
		mockMvc.perform(update("login.max-failures", "0")).andExpect(status().isBadRequest());
		mockMvc.perform(update("login.max-failures", "abc")).andExpect(status().isBadRequest());
		mockMvc.perform(update("login.lockout-minutes", "99999")).andExpect(status().isBadRequest());
		mockMvc.perform(update("upload.max-file-size-mb", "26")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.application-url", "http://insecure.example")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.application-url", "javascript:alert(1)")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.key-figures", "not json")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.key-figures", "[]")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.partners", "[]")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.maintenance", "yes")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.latitude", "95")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.latitude", "abc")).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.name", "x".repeat(101))).andExpect(status().isBadRequest());
		mockMvc.perform(update("site.partners", "[{\"name\":\"A\",\"logo\":\"http://x.fr/a.png\"}]"))
				.andExpect(status().isBadRequest());
		mockMvc.perform(update("site.partners", "[{\"name\":\"\",\"logo\":\"franceTravail\"}]"))
				.andExpect(status().isBadRequest());
		assertEquals(5, settings.getInt("login.max-failures", 5));
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void validUrlsAndFiguresAreAccepted() throws Exception {
		mockMvc.perform(update("site.info-meeting-url", "https://example.org/meeting")).andExpect(status().isOk());
		mockMvc.perform(update("site.key-figures", "[{\"value\":\"90 %\",\"label\":\"Success\",\"detail\":\"2024\"}]"))
				.andExpect(status().isOk());
		mockMvc.perform(update("upload.max-file-size-mb", "25")).andExpect(status().isOk());
		mockMvc.perform(update("site.maintenance", "true")).andExpect(status().isOk());
		mockMvc.perform(update("site.latitude", "48.79")).andExpect(status().isOk());
		mockMvc.perform(update("site.partners",
				"[{\"name\":\"A\",\"logo\":\"franceTravail\"},{\"name\":\"B\",\"logo\":\"https://example.org/b.png\"}]"))
				.andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void withoutCsrfTheUpdateIsForbidden() throws Exception {
		mockMvc.perform(put("/api/admin/settings/{key}", "login.max-failures").contentType(MediaType.APPLICATION_JSON)
				.content("{\"value\":\"3\"}")).andExpect(status().isForbidden());
	}
}
