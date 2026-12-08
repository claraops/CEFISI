package fr.upec.cefisi.role;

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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class RoleControllerTests {

	private static final String BODY = "{\"permissions\":[\"DOCUMENT_READ\",\"FOLDER_READ\"]}";

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private RoleRepository roles;
	@Autowired
	private PermissionRepository permissions;
	@Autowired
	private AuditLogRepository auditLogs;

	private Integer teacherId;
	private Integer superAdminId;

	@BeforeEach
	void setUp() {
		permissions.save(new Permission("DOCUMENT_READ", "Read documents"));
		permissions.save(new Permission("FOLDER_READ", "Read folders"));
		teacherId = roles.save(new Role("TEACHER")).getId();
		superAdminId = roles.save(new Role("SUPER_ADMIN")).getId();
	}

	@Test
	void listWithoutAuthenticationIsUnauthorized() throws Exception {
		mockMvc.perform(get("/api/admin/roles")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentCannotReadRoles() throws Exception {
		mockMvc.perform(get("/api/admin/roles")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherCannotReadRoles() throws Exception {
		mockMvc.perform(get("/api/admin/roles")).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminCanReadTheMatrix() throws Exception {
		mockMvc.perform(get("/api/admin/roles"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.permissions.length()").value(2))
				.andExpect(jsonPath("$.roles.length()").value(2))
				.andExpect(jsonPath("$.roles[?(@.label=='SUPER_ADMIN')].editable").value(false));
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminCannotUpdatePermissions() throws Exception {
		mockMvc.perform(put("/api/admin/roles/{id}/permissions", teacherId).with(csrf())
						.contentType(MediaType.APPLICATION_JSON).content(BODY))
				.andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherCannotUpdatePermissions() throws Exception {
		mockMvc.perform(put("/api/admin/roles/{id}/permissions", teacherId).with(csrf())
						.contentType(MediaType.APPLICATION_JSON).content(BODY))
				.andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(username = "root", roles = "SUPER_ADMIN")
	void superAdminUpdateIsVisibleOnTheNextReadAndAudited() throws Exception {
		mockMvc.perform(put("/api/admin/roles/{id}/permissions", teacherId).with(csrf())
						.contentType(MediaType.APPLICATION_JSON).content(BODY))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.permissions.length()").value(2));

		mockMvc.perform(get("/api/admin/roles"))
				.andExpect(jsonPath("$.roles[?(@.label=='TEACHER')].permissions.length()").value(2));

		assertEquals(1, auditLogs.count());
		assertEquals("root", auditLogs.findAll().get(0).getActor());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void superAdminRoleIsLocked() throws Exception {
		mockMvc.perform(put("/api/admin/roles/{id}/permissions", superAdminId).with(csrf())
						.contentType(MediaType.APPLICATION_JSON).content(BODY))
				.andExpect(status().isConflict());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void unknownRoleIsNotFound() throws Exception {
		mockMvc.perform(put("/api/admin/roles/{id}/permissions", 9999).with(csrf())
						.contentType(MediaType.APPLICATION_JSON).content(BODY))
				.andExpect(status().isNotFound());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void unknownPermissionCodeIsABadRequest() throws Exception {
		mockMvc.perform(put("/api/admin/roles/{id}/permissions", teacherId).with(csrf())
						.contentType(MediaType.APPLICATION_JSON).content("{\"permissions\":[\"NOPE\"]}"))
				.andExpect(status().isBadRequest());
	}

	@Test
	@WithMockUser(roles = "SUPER_ADMIN")
	void missingPermissionsFieldIsABadRequest() throws Exception {
		mockMvc.perform(put("/api/admin/roles/{id}/permissions", teacherId).with(csrf())
						.contentType(MediaType.APPLICATION_JSON).content("{}"))
				.andExpect(status().isBadRequest());
	}
}
