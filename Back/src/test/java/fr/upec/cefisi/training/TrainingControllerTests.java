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

import java.time.LocalDate;

import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class TrainingControllerTests {

	private static final String BODY = "{\"title\":\"Data analyst\",\"level\":\"RNCP 6\",\"objectives\":[\"Analyse\"],\"coverAccent\":\"teal\",\"published\":true}";

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private TrainingRepository trainings;
	@Autowired
	private TrainingSessionRepository sessions;
	@Autowired
	private AuditLogRepository auditLogs;

	@BeforeEach
	void setUp() {
		Training live = trainings.save(new Training("Live", "live", "RNCP 7"));
		Training draft = new Training("Draft", "draft", "RNCP 6");
		draft.setPublished(false, java.time.LocalDateTime.now());
		trainings.save(draft);
		sessions.save(new TrainingSession(LocalDate.now().plusDays(30), null, "Creteil", "OPEN", live));
	}

	@Test
	void publicCatalogueShowsPublishedTrainingsWithoutLogin() throws Exception {
		mockMvc.perform(get("/api/trainings")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
				.andExpect(jsonPath("$[0].slug").value("live")).andExpect(jsonPath("$[0].status").value("OPEN"))
				.andExpect(jsonPath("$[0].sessions.length()").value(1));
	}

	@Test
	void publicSearchFiltersByText() throws Exception {
		mockMvc.perform(get("/api/trainings").param("q", "nothing-matches")).andExpect(jsonPath("$.length()").value(0));
		mockMvc.perform(get("/api/trainings").param("q", "LIVE")).andExpect(jsonPath("$.length()").value(1));
	}

	@Test
	void publicDetailAnd404ForUnpublishedOrUnknown() throws Exception {
		mockMvc.perform(get("/api/trainings/live")).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Live"));
		mockMvc.perform(get("/api/trainings/draft")).andExpect(status().isNotFound());
		mockMvc.perform(get("/api/trainings/unknown")).andExpect(status().isNotFound());
	}

	@Test
	void adminRoutesRequireLogin() throws Exception {
		mockMvc.perform(get("/api/admin/trainings")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentCannotUseAdminRoutes() throws Exception {
		mockMvc.perform(get("/api/admin/trainings")).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(post("/api/admin/trainings").contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherCannotUseAdminRoutes() throws Exception {
		mockMvc.perform(get("/api/admin/trainings")).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(delete("/api/admin/trainings/live"))).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminSeesDraftsToo() throws Exception {
		mockMvc.perform(get("/api/admin/trainings")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void superAdminCreatesUpdatesPublishesAndDeletesWithAudit() throws Exception {
		mockMvc.perform(withCsrf(post("/api/admin/trainings").contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isCreated()).andExpect(jsonPath("$.slug").value("data-analyst"));
		mockMvc.perform(withCsrf(put("/api/admin/trainings/data-analyst").contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("Data analyst", "Data analyst 2")))).andExpect(status().isOk())
				.andExpect(jsonPath("$.title").value("Data analyst 2")).andExpect(jsonPath("$.slug").value("data-analyst"));
		mockMvc.perform(withCsrf(patch("/api/admin/trainings/data-analyst/published")
				.contentType(MediaType.APPLICATION_JSON).content("{\"published\":false}"))).andExpect(status().isOk())
				.andExpect(jsonPath("$.published").value(false));
		mockMvc.perform(withCsrf(delete("/api/admin/trainings/data-analyst"))).andExpect(status().isNoContent());

		var actions = auditLogs.findAll().stream().map(a -> a.getAction()).toList();
		assertTrue(actions.containsAll(java.util.List.of("TRAINING_CREATED", "TRAINING_UPDATED", "TRAINING_UNPUBLISHED",
				"TRAINING_DELETED")));
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void invalidInputIsRefused() throws Exception {
		mockMvc.perform(withCsrf(post("/api/admin/trainings").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\"\",\"level\":\"RNCP 6\"}"))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/admin/trainings").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\"X\",\"level\":\"RNCP 6\",\"slug\":\"Bad Slug\"}"))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/admin/trainings").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\"X\",\"level\":\"RNCP 6\",\"coverAccent\":\"red\"}"))).andExpect(status().isBadRequest());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void duplicateSlugAndDeleteWithSessionsAreConflicts() throws Exception {
		mockMvc.perform(withCsrf(post("/api/admin/trainings").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\"Other\",\"level\":\"RNCP 6\",\"slug\":\"live\"}"))).andExpect(status().isConflict());
		mockMvc.perform(withCsrf(delete("/api/admin/trainings/live"))).andExpect(status().isConflict());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void writeWithoutCsrfIsRefused() throws Exception {
		mockMvc.perform(post("/api/admin/trainings").contentType(MediaType.APPLICATION_JSON).content(BODY))
				.andExpect(status().isForbidden());
	}
}
