package fr.upec.cefisi.team;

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
class TeamControllerTests {

	private static final String BODY = "{\"name\":\"Ada\",\"position\":\"Teacher\",\"photo\":\"ada-lovelace\",\"expertise\":[\" Math \"],\"published\":true}";

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private TeamMemberRepository members;
	@Autowired
	private AuditLogRepository auditLogs;

	@BeforeEach
	void setUp() {
		members.deleteAll();
		members.save(TeamMember.create(form("Zed", true), 2));
		members.save(TeamMember.create(form("Amy", true), 1));
		members.save(TeamMember.create(form("Hidden", false), 3));
	}

	private static TeamDtos.TeamForm form(String name, boolean published) {
		return new TeamDtos.TeamForm(name, "Role", null, null, null, null, false, published);
	}

	@Test
	void publicListHasPublishedMembersInOrderWithoutLogin() throws Exception {
		mockMvc.perform(get("/api/team-members")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2))
				.andExpect(jsonPath("$[0].name").value("Amy")).andExpect(jsonPath("$[1].name").value("Zed"));
	}

	@Test
	void anonymousIs401OnAdmin() throws Exception {
		mockMvc.perform(get("/api/admin/team-members")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherAndStudentAreForbidden() throws Exception {
		mockMvc.perform(get("/api/admin/team-members")).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(post("/api/admin/team-members").contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentIsForbidden() throws Exception {
		mockMvc.perform(withCsrf(delete("/api/admin/team-members/1"))).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminSeesHiddenAndManagesMembersWithAudit() throws Exception {
		mockMvc.perform(get("/api/admin/team-members")).andExpect(jsonPath("$.length()").value(3));
		String json = mockMvc.perform(withCsrf(post("/api/admin/team-members").contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isCreated()).andExpect(jsonPath("$.sortOrder").value(4))
				.andExpect(jsonPath("$.expertise[0]").value("Math")).andReturn().getResponse().getContentAsString();
		String id = json.replaceAll(".*\"id\":(\\d+).*", "$1");
		mockMvc.perform(withCsrf(put("/api/admin/team-members/" + id).contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("Ada", "Ada L.")))).andExpect(jsonPath("$.name").value("Ada L."));
		mockMvc.perform(withCsrf(delete("/api/admin/team-members/" + id))).andExpect(status().isNoContent());
		var actions = auditLogs.findAll().stream().map(a -> a.getAction()).toList();
		assertTrue(actions.containsAll(java.util.List.of("TEAM_MEMBER_CREATED", "TEAM_MEMBER_UPDATED", "TEAM_MEMBER_DELETED")));
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void photoMustBeAKeyOrHttpsUrl() throws Exception {
		for (String bad : new String[] { "javascript:alert(1)", "http://x.test/a.png", "data:image/png;base64,AAA", "../etc/passwd" }) {
			mockMvc.perform(withCsrf(post("/api/admin/team-members").contentType(MediaType.APPLICATION_JSON)
					.content(BODY.replace("ada-lovelace", bad)))).andExpect(status().isBadRequest());
		}
		mockMvc.perform(withCsrf(post("/api/admin/team-members").contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("ada-lovelace", "https://cdn.test/a.png")))).andExpect(status().isCreated());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void reorderReplacesTheOrderAndRejectsPartialLists() throws Exception {
		var all = members.findAllByOrderBySortOrderAscIdAsc();
		int amy = all.get(0).getId(), zed = all.get(1).getId(), hidden = all.get(2).getId();
		mockMvc.perform(withCsrf(put("/api/admin/team-members/order").contentType(MediaType.APPLICATION_JSON)
				.content("{\"ids\":[" + zed + "," + amy + "," + hidden + "]}"))).andExpect(status().isOk())
				.andExpect(jsonPath("$[0].name").value("Zed"));
		mockMvc.perform(withCsrf(put("/api/admin/team-members/order").contentType(MediaType.APPLICATION_JSON)
				.content("{\"ids\":[" + zed + "]}"))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/admin/team-members").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\",\"position\":\"x\"}")))
				.andExpect(status().isBadRequest());
	}
}
