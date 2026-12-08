package fr.upec.cefisi.training;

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

import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AdminSessionControllerTests {

	private static final String BODY = "{\"trainingSlug\":\"live\",\"startDate\":\"2027-02-01\",\"endDate\":\"2027-12-01\",\"status\":\"OPEN\",\"mode\":\"HYBRID\",\"capacity\":12,\"published\":true}";

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private TrainingRepository trainings;
	@Autowired
	private AuditLogRepository auditLogs;

	@BeforeEach
	void setUp() {
		trainings.save(new Training("Live", "live", "RNCP 7"));
	}

	@Test
	void anonymousIs401AndNonAdminsAre403() throws Exception {
		mockMvc.perform(get("/api/admin/sessions")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherIsForbidden() throws Exception {
		mockMvc.perform(get("/api/admin/sessions")).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(post("/api/admin/sessions").contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentIsForbidden() throws Exception {
		mockMvc.perform(withCsrf(delete("/api/admin/sessions/1"))).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminCreatesUpdatesDeletesWithAudit() throws Exception {
		String json = mockMvc.perform(withCsrf(post("/api/admin/sessions").contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isCreated()).andExpect(jsonPath("$.enrolled").value(0))
				.andExpect(jsonPath("$.capacity").value(12)).andReturn().getResponse().getContentAsString();
		String id = json.replaceAll(".*\"id\":(\\d+).*", "$1");
		mockMvc.perform(withCsrf(put("/api/admin/sessions/" + id).contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("HYBRID", "REMOTE")))).andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("REMOTE"));
		mockMvc.perform(get("/api/admin/sessions")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
		mockMvc.perform(withCsrf(delete("/api/admin/sessions/" + id))).andExpect(status().isNoContent());
		var actions = auditLogs.findAll().stream().map(a -> a.getAction()).toList();
		assertTrue(actions.containsAll(java.util.List.of("SESSION_CREATED", "SESSION_UPDATED", "SESSION_DELETED")));
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void invalidInputsAreRefused() throws Exception {
		mockMvc.perform(withCsrf(post("/api/admin/sessions").contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("2027-12-01", "2026-01-01")))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/admin/sessions").contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("OPEN", "BOGUS")))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/admin/sessions").contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("live", "nope")))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/admin/sessions").contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("12", "-1")))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(delete("/api/admin/sessions/999999"))).andExpect(status().isNotFound());
	}
}
