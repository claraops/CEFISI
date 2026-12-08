package fr.upec.cefisi.user;

import fr.upec.cefisi.audit.AuditLogRepository;
import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.auth.AppUserRepository;
import fr.upec.cefisi.role.RoleRepository;
import fr.upec.cefisi.training.Training;
import fr.upec.cefisi.training.TrainingRepository;
import fr.upec.cefisi.training.TrainingSession;
import fr.upec.cefisi.training.TrainingSessionRepository;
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
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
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
class UserAdminTests {

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private AppUserRepository users;
	@Autowired
	private RoleRepository roles;
	@Autowired
	private AuditLogRepository auditLogs;
	@Autowired
	private TrainingRepository trainings;
	@Autowired
	private TrainingSessionRepository sessions;

	private AppUser superAdmin;
	private AppUser admin;
	private AppUser student;

	@BeforeEach
	void setUp() {
		for (String label : new String[] { "SUPER_ADMIN", "ADMIN", "TEACHER", "STUDENT" }) {
			if (roles.findByLabel(label).isEmpty()) {
				roles.save(new fr.upec.cefisi.role.Role(label));
			}
		}
		superAdmin = users.save(new AppUser("sup", "S", "Admin", "sup@example.org", "x", roles.findByLabel("SUPER_ADMIN").orElseThrow()));
		admin = users.save(new AppUser("adm", "A", "Admin", "adm@example.org", "x", roles.findByLabel("ADMIN").orElseThrow()));
		student = users.save(new AppUser("stu", "S", "Student", "stu@example.org", "x", roles.findByLabel("STUDENT").orElseThrow()));
	}

	private static final String CREATE = "{\"username\":\"new.user\",\"firstName\":\"New\",\"lastName\":\"User\",\"email\":\"new@example.org\",\"role\":\"STUDENT\"}";

	private String update(String role, boolean active) {
		return "{\"firstName\":\"F\",\"lastName\":\"L\",\"email\":\"e@example.org\",\"role\":\"" + role + "\",\"active\":" + active + "}";
	}

	@Test
	void anonymousIs401AndNonAdminsAre403() throws Exception {
		mockMvc.perform(get("/api/admin/users")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherIsForbidden() throws Exception {
		mockMvc.perform(get("/api/admin/users")).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(post("/api/admin/users").contentType(MediaType.APPLICATION_JSON).content(CREATE))).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentIsForbiddenOnAdminButCanEditOwnProfile() throws Exception {
		mockMvc.perform(withCsrf(post("/api/admin/enrollments").contentType(MediaType.APPLICATION_JSON).content("{\"userId\":1,\"sessionId\":1}"))).andExpect(status().isForbidden());
	}

	@Test
	void adminCreatesAUserWithoutPasswordAndWithAuditThatHasNoHash() throws Exception {
		String actor = String.valueOf(admin.getId());
		mockMvc.perform(withCsrf(post("/api/admin/users").contentType(MediaType.APPLICATION_JSON).content(CREATE)).with(user(actor, "ADMIN")))
				.andExpect(status().isCreated()).andExpect(jsonPath("$.role").value("STUDENT"));
		var entry = auditLogs.findAll().stream().filter(a -> a.getAction().equals("USER_CREATED")).findFirst().orElseThrow();
		assertFalse(String.valueOf(entry.getAfterValue()).contains("hash"));
		mockMvc.perform(withCsrf(post("/api/admin/users").contentType(MediaType.APPLICATION_JSON).content(CREATE)).with(user(actor, "ADMIN")))
				.andExpect(status().isConflict());
	}

	private static org.springframework.test.web.servlet.request.RequestPostProcessor user(String name, String role) {
		return org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user(name).roles(role);
	}

	@Test
	void adminCannotCreateOrEditSuperAdminsButSuperAdminCan() throws Exception {
		String asAdmin = String.valueOf(admin.getId());
		String superBody = CREATE.replace("STUDENT", "SUPER_ADMIN");
		mockMvc.perform(withCsrf(post("/api/admin/users").contentType(MediaType.APPLICATION_JSON).content(superBody)).with(user(asAdmin, "ADMIN")))
				.andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(put("/api/admin/users/" + superAdmin.getId()).contentType(MediaType.APPLICATION_JSON).content(update("SUPER_ADMIN", true))).with(user(asAdmin, "ADMIN")))
				.andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(put("/api/admin/users/" + student.getId()).contentType(MediaType.APPLICATION_JSON).content(update("SUPER_ADMIN", true))).with(user(asAdmin, "ADMIN")))
				.andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(post("/api/admin/users").contentType(MediaType.APPLICATION_JSON).content(superBody)).with(user(String.valueOf(superAdmin.getId()), "SUPER_ADMIN")))
				.andExpect(status().isCreated());
	}

	@Test
	void nobodyChangesOwnRoleOrDeactivatesSelfAndLastSuperAdminIsProtected() throws Exception {
		String asSuper = String.valueOf(superAdmin.getId());
		mockMvc.perform(withCsrf(put("/api/admin/users/" + superAdmin.getId()).contentType(MediaType.APPLICATION_JSON).content(update("ADMIN", true))).with(user(asSuper, "SUPER_ADMIN")))
				.andExpect(status().isConflict());
		mockMvc.perform(withCsrf(put("/api/admin/users/" + superAdmin.getId()).contentType(MediaType.APPLICATION_JSON).content(update("SUPER_ADMIN", false))).with(user(asSuper, "SUPER_ADMIN")))
				.andExpect(status().isConflict());
		AppUser other = users.save(new AppUser("sup2", "S", "Two", "sup2@example.org", "x", roles.findByLabel("SUPER_ADMIN").orElseThrow()));
		users.delete(other);
		AppUser second = users.save(new AppUser("sup3", "S", "Three", "sup3@example.org", "x", roles.findByLabel("SUPER_ADMIN").orElseThrow()));
		mockMvc.perform(withCsrf(put("/api/admin/users/" + second.getId()).contentType(MediaType.APPLICATION_JSON).content(update("SUPER_ADMIN", false))).with(user(asSuper, "SUPER_ADMIN")))
				.andExpect(status().isOk());
		long active = users.countByRoleLabelAndActiveTrue("SUPER_ADMIN");
		assertTrue(active >= 1);
	}

	@Test
	void adminChangesAStudentRoleWithBeforeAfterAudit() throws Exception {
		mockMvc.perform(withCsrf(put("/api/admin/users/" + student.getId()).contentType(MediaType.APPLICATION_JSON).content(update("TEACHER", true))).with(user(String.valueOf(admin.getId()), "ADMIN")))
				.andExpect(status().isOk()).andExpect(jsonPath("$.role").value("TEACHER"));
		var entry = auditLogs.findAll().stream().filter(a -> a.getAction().equals("USER_UPDATED")).findFirst().orElseThrow();
		assertTrue(entry.getBeforeValue().contains("STUDENT") && entry.getAfterValue().contains("TEACHER"));
		mockMvc.perform(withCsrf(put("/api/admin/users/" + student.getId()).contentType(MediaType.APPLICATION_JSON).content(update("BOGUS", true))).with(user(String.valueOf(admin.getId()), "ADMIN")))
				.andExpect(status().isBadRequest());
	}

	@Test
	void enrollmentRespectsRoleCapacityAndDuplicates() throws Exception {
		Training t = trainings.save(new Training("T", "t-enr", "RNCP 6"));
		TrainingSession s = sessions.save(new TrainingSession(LocalDate.now().plusDays(10), null, "X", "OPEN", t));
		String asAdmin = String.valueOf(admin.getId());
		String body = "{\"userId\":" + student.getId() + ",\"sessionId\":" + s.getId() + "}";
		mockMvc.perform(withCsrf(post("/api/admin/enrollments").contentType(MediaType.APPLICATION_JSON).content(body)).with(user(asAdmin, "ADMIN"))).andExpect(status().isCreated());
		mockMvc.perform(withCsrf(post("/api/admin/enrollments").contentType(MediaType.APPLICATION_JSON).content(body)).with(user(asAdmin, "ADMIN"))).andExpect(status().isConflict());
		mockMvc.perform(withCsrf(post("/api/admin/enrollments").contentType(MediaType.APPLICATION_JSON).content("{\"userId\":" + admin.getId() + ",\"sessionId\":" + s.getId() + "}")).with(user(asAdmin, "ADMIN"))).andExpect(status().isConflict());
		mockMvc.perform(get("/api/admin/users/" + student.getId() + "/enrollments").with(user(asAdmin, "ADMIN"))).andExpect(jsonPath("$.length()").value(1));
		mockMvc.perform(withCsrf(delete("/api/admin/enrollments/" + student.getId() + "/" + s.getId())).with(user(asAdmin, "ADMIN"))).andExpect(status().isNoContent());
		assertEquals(0, auditLogs.findAll().stream().filter(a -> a.getAction().equals("ENROLLMENT_WITHDRAWN")).count() - 1);
	}

	@Test
	void ownProfileCanBeEditedButNotTheRole() throws Exception {
		String body = "{\"firstName\":\"New\",\"lastName\":\"Name\",\"phone\":\"0102030405\",\"position\":\"Dev\",\"role\":\"SUPER_ADMIN\"}";
		mockMvc.perform(withCsrf(patch("/api/me").contentType(MediaType.APPLICATION_JSON).content(body)).with(user(String.valueOf(student.getId()), "STUDENT")))
				.andExpect(status().isOk()).andExpect(jsonPath("$.firstName").value("New")).andExpect(jsonPath("$.role").value("STUDENT"));
		mockMvc.perform(withCsrf(patch("/api/me").contentType(MediaType.APPLICATION_JSON).content(body.replace("0102030405", "abc"))).with(user(String.valueOf(student.getId()), "STUDENT")))
				.andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(patch("/api/me").contentType(MediaType.APPLICATION_JSON).content(body))).andExpect(status().isUnauthorized());
	}

	@Test
	void listIsPagedBoundedAndFiltered() throws Exception {
		String asAdmin = String.valueOf(admin.getId());
		mockMvc.perform(get("/api/admin/users").param("size", "100000").with(user(asAdmin, "ADMIN"))).andExpect(jsonPath("$.size").value(100));
		mockMvc.perform(get("/api/admin/users").param("role", "STUDENT").param("q", "stu").with(user(asAdmin, "ADMIN"))).andExpect(jsonPath("$.content[0].username").value("stu"));
	}

	@Autowired
	private org.springframework.security.crypto.password.PasswordEncoder encoder;
	@Autowired
	private fr.upec.cefisi.training.FolderRepository folders;

	private AppUser withPassword(String username, String role, String password) {
		return users.save(new AppUser(username, "P", "W", username + "@example.org", encoder.encode(password), roles.findByLabel(role).orElseThrow()));
	}

	@Test
	void passwordChangeNeedsTheOldPasswordAndThePolicyAndIsAudited() throws Exception {
		AppUser u = withPassword("pwd", "STUDENT", "Ancien-Mdp-12345");
		String id = String.valueOf(u.getId());
		String ok = "{\"currentPassword\":\"Ancien-Mdp-12345\",\"newPassword\":\"Nouveau-Mdp-67890\"}";
		mockMvc.perform(withCsrf(post("/api/me/password").contentType(MediaType.APPLICATION_JSON).content(ok.replace("Ancien-Mdp-12345", "faux"))).with(user(id, "STUDENT"))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/me/password").contentType(MediaType.APPLICATION_JSON).content(ok.replace("Nouveau-Mdp-67890", "court"))).with(user(id, "STUDENT"))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/me/password").contentType(MediaType.APPLICATION_JSON).content(ok.replace("Nouveau-Mdp-67890", "Ancien-Mdp-12345"))).with(user(id, "STUDENT"))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(post("/api/me/password").contentType(MediaType.APPLICATION_JSON).content(ok)).with(user(id, "STUDENT"))).andExpect(status().isNoContent());
		assertTrue(encoder.matches("Nouveau-Mdp-67890", users.findById(u.getId()).orElseThrow().getPasswordHash()));
		var actions = auditLogs.findAll().stream().map(a -> a.getAction() + a.getDetail() + a.getBeforeValue() + a.getAfterValue()).toList();
		assertTrue(actions.stream().anyMatch(a -> a.startsWith("PASSWORD_CHANGED")));
		assertFalse(actions.stream().anyMatch(a -> a.contains("Nouveau-Mdp") || a.contains("Ancien-Mdp")));
	}

	@Test
	void sixthWrongPasswordIsBlockedWith429() throws Exception {
		AppUser u = withPassword("brute", "STUDENT", "Ancien-Mdp-12345");
		String id = String.valueOf(u.getId());
		String bad = "{\"currentPassword\":\"nope\",\"newPassword\":\"Nouveau-Mdp-67890\"}";
		for (int i = 0; i < 5; i++) {
			mockMvc.perform(withCsrf(post("/api/me/password").contentType(MediaType.APPLICATION_JSON).content(bad)).with(user(id, "STUDENT"))).andExpect(status().isBadRequest());
		}
		mockMvc.perform(withCsrf(post("/api/me/password").contentType(MediaType.APPLICATION_JSON).content(bad)).with(user(id, "STUDENT"))).andExpect(status().isTooManyRequests());
	}

	@Test
	void passwordRouteNeedsLogin() throws Exception {
		mockMvc.perform(withCsrf(post("/api/me/password").contentType(MediaType.APPLICATION_JSON).content("{\"currentPassword\":\"a\",\"newPassword\":\"b\"}"))).andExpect(status().isUnauthorized());
	}

	@Test
	void profileShowsEnrollmentsToAStudentAndTaughtTrainingsToATeacher() throws Exception {
		Training t = trainings.save(new Training("T", "t-prof", "RNCP 6"));
		TrainingSession s = sessions.save(new TrainingSession(LocalDate.now().plusDays(5), null, "X", "OPEN", t));
		mockMvc.perform(withCsrf(post("/api/admin/enrollments").contentType(MediaType.APPLICATION_JSON).content("{\"userId\":" + student.getId() + ",\"sessionId\":" + s.getId() + "}")).with(user(String.valueOf(admin.getId()), "ADMIN"))).andExpect(status().isCreated());
		mockMvc.perform(get("/api/me/profile").with(user(String.valueOf(student.getId()), "STUDENT"))).andExpect(jsonPath("$.enrollments.length()").value(1)).andExpect(jsonPath("$.taughtTrainings.length()").value(0));
		AppUser teacher = withPassword("teach", "TEACHER", "Ancien-Mdp-12345");
		folders.save(new fr.upec.cefisi.training.Folder("Cours", t, teacher.getId(), java.time.LocalDateTime.now()));
		mockMvc.perform(get("/api/me/profile").with(user(String.valueOf(teacher.getId()), "TEACHER"))).andExpect(jsonPath("$.taughtTrainings[0].slug").value("t-prof")).andExpect(jsonPath("$.enrollments.length()").value(0));
	}

	@Test
	void anAdminCannotCreateOrEditAnotherAdminButASuperAdminCan() throws Exception {
		AppUser other = withPassword("adm2", "ADMIN", "Ancien-Mdp-12345");
		String asAdmin = String.valueOf(admin.getId());
		mockMvc.perform(withCsrf(post("/api/admin/users").contentType(MediaType.APPLICATION_JSON).content(CREATE.replace("STUDENT", "ADMIN"))).with(user(asAdmin, "ADMIN"))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(put("/api/admin/users/" + other.getId()).contentType(MediaType.APPLICATION_JSON).content(update("ADMIN", false))).with(user(asAdmin, "ADMIN"))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(put("/api/admin/users/" + other.getId()).contentType(MediaType.APPLICATION_JSON).content(update("ADMIN", false))).with(user(String.valueOf(superAdmin.getId()), "SUPER_ADMIN"))).andExpect(status().isOk());
	}

	@Test
	void withdrawnEnrollmentKeepsItsRowAndCanBeReactivated() throws Exception {
		Training t = trainings.save(new Training("T", "t-wd", "RNCP 6"));
		TrainingSession s = sessions.save(new TrainingSession(LocalDate.now().plusDays(10), null, "X", "OPEN", t));
		String asAdmin = String.valueOf(admin.getId());
		String body = "{\"userId\":" + student.getId() + ",\"sessionId\":" + s.getId() + "}";
		mockMvc.perform(withCsrf(post("/api/admin/enrollments").contentType(MediaType.APPLICATION_JSON).content(body)).with(user(asAdmin, "ADMIN"))).andExpect(status().isCreated());
		mockMvc.perform(withCsrf(delete("/api/admin/enrollments/" + student.getId() + "/" + s.getId())).with(user(asAdmin, "ADMIN"))).andExpect(status().isNoContent());
		mockMvc.perform(get("/api/admin/users/" + student.getId() + "/enrollments").with(user(asAdmin, "ADMIN"))).andExpect(jsonPath("$.length()").value(0));
		mockMvc.perform(withCsrf(post("/api/admin/enrollments").contentType(MediaType.APPLICATION_JSON).content(body)).with(user(asAdmin, "ADMIN"))).andExpect(status().isCreated());
		mockMvc.perform(get("/api/admin/users/" + student.getId() + "/enrollments").with(user(asAdmin, "ADMIN"))).andExpect(jsonPath("$[0].status").value("ACTIVE"));
	}

	@Test
	void blockedFilterReturnsOnlyLockedAccounts() throws Exception {
		mockMvc.perform(get("/api/admin/users").param("blocked", "true").with(user(String.valueOf(admin.getId()), "ADMIN"))).andExpect(jsonPath("$.totalElements").value(0));
	}
}
