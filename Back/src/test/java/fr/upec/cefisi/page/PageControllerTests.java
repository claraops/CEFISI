package fr.upec.cefisi.page;

import fr.upec.cefisi.audit.AuditLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PageControllerTests {

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private PageRepository pages;
	@Autowired
	private AuditLogRepository auditLogs;

	private Integer legalId;
	private Integer draftId;

	@BeforeEach
	void setUp() {
		pages.deleteAll();
		LocalDateTime now = LocalDateTime.now();
		legalId = pages.save(new Page("legal-notice", "Mentions", "Texte", true, null, now)).getId();
		draftId = pages.save(new Page("draft", "Brouillon", "Secret", false, null, now)).getId();
	}

	@Test
	void publicPageIsServedWithoutLogin() throws Exception {
		mockMvc.perform(get("/api/pages/legal-notice")).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Mentions"));
	}

	@Test
	void unpublishedPageIs404AndAbsentFromLinks() throws Exception {
		mockMvc.perform(get("/api/pages/draft")).andExpect(status().isNotFound());
		mockMvc.perform(get("/api/pages")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
				.andExpect(content().string(not(containsString("Secret"))));
	}

	@Test
	void anonymousIs401AndOtherRolesAre403OnAdmin() throws Exception {
		mockMvc.perform(get("/api/admin/pages")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherIs403OnAdmin() throws Exception {
		mockMvc.perform(get("/api/admin/pages")).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(delete("/api/admin/pages/" + draftId))).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentIs403OnAdmin() throws Exception {
		mockMvc.perform(get("/api/admin/pages")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(username = "1", roles = "ADMIN")
	void adminListsAllIncludingDrafts() throws Exception {
		mockMvc.perform(get("/api/admin/pages")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
	}

	@Test
	@WithMockUser(username = "1", roles = "ADMIN")
	void createStripsMarkupAndRejectsBadOrDuplicateSlug() throws Exception {
		String ok = "{\"slug\":\"a-propos\",\"title\":\"A propos\",\"content\":\"Bonjour <script>alert(1)</script>monde\",\"published\":true}";
		mockMvc.perform(withCsrf(post("/api/admin/pages")).contentType(MediaType.APPLICATION_JSON).content(ok))
				.andExpect(status().isCreated()).andExpect(jsonPath("$.content").value("Bonjour alert(1)monde"));
		mockMvc.perform(withCsrf(post("/api/admin/pages")).contentType(MediaType.APPLICATION_JSON).content(ok))
				.andExpect(status().isConflict());
		mockMvc.perform(withCsrf(post("/api/admin/pages")).contentType(MediaType.APPLICATION_JSON)
				.content("{\"slug\":\"Bad Slug\",\"title\":\"x\"}")).andExpect(status().isBadRequest());
		mockMvc.perform(post("/api/admin/pages").contentType(MediaType.APPLICATION_JSON).content(ok)).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(username = "1", roles = "SUPER_ADMIN")
	void updateKeepsSlugAndAuditsPublishChange() throws Exception {
		mockMvc.perform(withCsrf(put("/api/admin/pages/" + draftId)).contentType(MediaType.APPLICATION_JSON)
				.content("{\"slug\":\"hacked\",\"title\":\"Nouveau\",\"content\":\"Visible\",\"published\":true}"))
				.andExpect(status().isOk()).andExpect(jsonPath("$.slug").value("draft")).andExpect(jsonPath("$.published").value(true));
		mockMvc.perform(get("/api/pages/draft")).andExpect(status().isOk());
		assertTrue(auditLogs.findAll().stream().anyMatch(a -> a.getAction().equals("PAGE_PUBLISHED")));
	}

	@Test
	@WithMockUser(username = "1", roles = "ADMIN")
	void legalPageCannotBeDeletedButDraftCanAndUnknownIs404() throws Exception {
		mockMvc.perform(withCsrf(delete("/api/admin/pages/" + legalId))).andExpect(status().isConflict());
		mockMvc.perform(withCsrf(delete("/api/admin/pages/" + draftId))).andExpect(status().isNoContent());
		mockMvc.perform(withCsrf(delete("/api/admin/pages/99999"))).andExpect(status().isNotFound());
		assertTrue(auditLogs.findAll().stream().anyMatch(a -> a.getAction().equals("PAGE_DELETED")));
	}
}
