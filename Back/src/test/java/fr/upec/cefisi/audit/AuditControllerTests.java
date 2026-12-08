package fr.upec.cefisi.audit;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuditControllerTests {

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private AuditLogRepository repository;

	private Integer firstId;

	@BeforeEach
	void setUp() {
		firstId = repository.save(new AuditLog("alice", "SETTING_UPDATED", "setting", "login.max-failures", "x", "5", "3"))
				.getId();
		repository.save(new AuditLog("bob", "ROLE_PERMISSIONS_UPDATED", "role", "3", "TEACHER", "A", "A\nB"));
		repository.save(new AuditLog("alice", "USER_UNLOCKED", "user", "7", "teach"));
	}

	@Test
	void withoutAuthenticationIsUnauthorized() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherIsRefused() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs")).andExpect(status().isForbidden());
		mockMvc.perform(get("/api/admin/audit-logs/{id}", firstId)).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentIsRefused() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminListsNewestFirstWithPagination() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs").param("size", "2")).andExpect(status().isOk())
				.andExpect(jsonPath("$.content.length()").value(2)).andExpect(jsonPath("$.totalElements").value(3))
				.andExpect(jsonPath("$.totalPages").value(2)).andExpect(jsonPath("$.content[0].action").value("USER_UNLOCKED"));
		mockMvc.perform(get("/api/admin/audit-logs").param("size", "2").param("page", "1"))
				.andExpect(jsonPath("$.content.length()").value(1));
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void filtersByActorActionAndTargetType() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs").param("actor", "ALI")).andExpect(jsonPath("$.totalElements").value(2));
		mockMvc.perform(get("/api/admin/audit-logs").param("action", "USER_UNLOCKED"))
				.andExpect(jsonPath("$.totalElements").value(1));
		mockMvc.perform(get("/api/admin/audit-logs").param("targetType", "role").param("actor", "bob"))
				.andExpect(jsonPath("$.totalElements").value(1));
		mockMvc.perform(get("/api/admin/audit-logs").param("actor", "nobody")).andExpect(jsonPath("$.totalElements").value(0));
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void filtersByDateRange() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs").param("from", "2000-01-01").param("to", "2000-12-31"))
				.andExpect(jsonPath("$.totalElements").value(0));
		mockMvc.perform(get("/api/admin/audit-logs").param("from", "2000-01-01")).andExpect(jsonPath("$.totalElements").value(3));
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void invalidParametersAreBadRequests() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs").param("size", "500")).andExpect(status().isBadRequest());
		mockMvc.perform(get("/api/admin/audit-logs").param("page", "-1")).andExpect(status().isBadRequest());
		mockMvc.perform(get("/api/admin/audit-logs").param("from", "2026-02-01").param("to", "2026-01-01"))
				.andExpect(status().isBadRequest());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void detailShowsBeforeAndAfter() throws Exception {
		mockMvc.perform(get("/api/admin/audit-logs/{id}", firstId)).andExpect(status().isOk())
				.andExpect(jsonPath("$.before").value("5")).andExpect(jsonPath("$.after").value("3"));
		mockMvc.perform(get("/api/admin/audit-logs/{id}", 99999)).andExpect(status().isNotFound());
	}
}
