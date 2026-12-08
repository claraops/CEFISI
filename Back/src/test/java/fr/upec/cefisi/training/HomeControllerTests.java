package fr.upec.cefisi.training;

import fr.upec.cefisi.setting.Setting;
import fr.upec.cefisi.setting.SettingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The home page routes are public: they answer without a login and for every role. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class HomeControllerTests {

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private TrainingSessionRepository sessions;
	@Autowired
	private TrainingRepositoryForTests trainings;
	@Autowired
	private SettingRepository settings;

	@BeforeEach
	void setUp() {
		Training moa = trainings.save(new Training("MOA SI", "moa-si", "RNCP 7"));
		sessions.save(new TrainingSession(LocalDate.now().minusDays(10), null, "Creteil", "OPEN", moa));
		sessions.save(new TrainingSession(LocalDate.now().plusDays(40), null, "Creteil", "FULL", moa));
		sessions.save(new TrainingSession(LocalDate.now().plusDays(10), null, "Creteil", "OPEN", moa));
	}

	@Test
	void sessionsAreAvailableWithoutLoginAndSortedWithoutPastOnes() throws Exception {
		mockMvc.perform(get("/api/sessions/next")).andExpect(status().isOk())
				.andExpect(jsonPath("$.length()").value(2)).andExpect(jsonPath("$[0].status").value("OPEN"))
				.andExpect(jsonPath("$[1].status").value("FULL")).andExpect(jsonPath("$[0].training.slug").value("moa-si"));
	}

	@Test
	void sessionsExposeNoPersonalField() throws Exception {
		mockMvc.perform(get("/api/sessions/next")).andExpect(content().string(not(containsString("email"))))
				.andExpect(content().string(not(containsString("user"))));
	}

	@Test
	void limitIsAppliedAndValidated() throws Exception {
		mockMvc.perform(get("/api/sessions/next").param("limit", "1")).andExpect(jsonPath("$.length()").value(1));
		mockMvc.perform(get("/api/sessions/next").param("limit", "50")).andExpect(status().isBadRequest());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void sessionsAnswerForAStudent() throws Exception {
		mockMvc.perform(get("/api/sessions/next")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void sessionsAnswerForATeacher() throws Exception {
		mockMvc.perform(get("/api/sessions/next")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void sessionsAnswerForAnAdmin() throws Exception {
		mockMvc.perform(get("/api/sessions/next")).andExpect(status().isOk());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void sessionsAnswerForASuperAdmin() throws Exception {
		mockMvc.perform(get("/api/sessions/next")).andExpect(status().isOk());
	}

	@Test
	void publicSettingsComeFromTheDefaultsAndExposeOnlyTheWhitelist() throws Exception {
		mockMvc.perform(get("/api/settings/public")).andExpect(status().isOk())
				.andExpect(jsonPath("$.applicationUrl").value("https://candidatures-cefisi.com"))
				.andExpect(jsonPath("$.keyFigures.length()").value(4))
				.andExpect(jsonPath("$.partners[0].name").value("France Travail"))
				.andExpect(jsonPath("$.site.name").value("CEFISI")).andExpect(jsonPath("$.site.maintenance").value(false))
				.andExpect(jsonPath("$.site.latitude").value(48.7980788))
				.andExpect(jsonPath("$.keyFigures[0].label").value("Taux de r\u00e9ussite et d'insertion \u00e0 6 mois"))
				.andExpect(content().string(not(containsString("max-failures"))))
				.andExpect(content().string(not(containsString("upload"))));
	}

	@Test
	void aStoredValueOverridesTheDefault() throws Exception {
		settings.save(new Setting("site.application-url", "https://example.org/apply"));

		mockMvc.perform(get("/api/settings/public")).andExpect(jsonPath("$.applicationUrl").value("https://example.org/apply"));
	}

	@Test
	void malformedStoredJsonGivesEmptyListsNotAnError() throws Exception {
		settings.save(new Setting("site.key-figures", "not json"));
		settings.save(new Setting("site.partners", "{"));

		mockMvc.perform(get("/api/settings/public")).andExpect(status().isOk())
				.andExpect(jsonPath("$.keyFigures.length()").value(0)).andExpect(jsonPath("$.partners.length()").value(0));
	}
}
