package fr.upec.cefisi.dashboard;

import fr.upec.cefisi.audit.AuditLog;
import fr.upec.cefisi.audit.AuditLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class DashboardTests {

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private AuditLogRepository audit;

	@Test
	void anonymousIsUnauthorized() throws Exception {
		mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherIsRefused() throws Exception {
		mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentIsRefused() throws Exception {
		mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminSeesCountersAndNewestActivityFirst() throws Exception {
		audit.save(new AuditLog("alice", "USER_UNLOCKED", "user", "7", "teach"));
		mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isOk())
				.andExpect(jsonPath("$.activeUsers").value(greaterThanOrEqualTo(0)))
				.andExpect(jsonPath("$.blockedUsers").value(0)).andExpect(jsonPath("$.unreadMessages").value(greaterThanOrEqualTo(0)))
				.andExpect(jsonPath("$.upcomingSessions").isArray()).andExpect(jsonPath("$.recentActivity.length()").value(greaterThanOrEqualTo(1)))
				.andExpect(jsonPath("$.recentActivity[0].action").value("USER_UNLOCKED"));
	}
}
