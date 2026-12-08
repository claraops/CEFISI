package fr.upec.cefisi.document;

import fr.upec.cefisi.audit.AuditLogRepository;
import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.auth.AppUserRepository;
import fr.upec.cefisi.role.Role;
import fr.upec.cefisi.role.RoleRepository;
import fr.upec.cefisi.training.Enrollment;
import fr.upec.cefisi.training.EnrollmentRepository;
import fr.upec.cefisi.training.Folder;
import fr.upec.cefisi.training.FolderRepository;
import fr.upec.cefisi.training.Training;
import fr.upec.cefisi.training.TrainingRepository;
import fr.upec.cefisi.training.TrainingSession;
import fr.upec.cefisi.training.TrainingSessionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;

import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "app.storage.path=target/test-storage")
@AutoConfigureMockMvc
@Transactional
class DocumentTests {

	private static final byte[] PDF = "%PDF-1.4 test".getBytes(StandardCharsets.UTF_8);
	private static final byte[] PNG = { (byte) 0x89, 'P', 'N', 'G', 1, 2, 3 };

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private AppUserRepository users;
	@Autowired
	private RoleRepository roles;
	@Autowired
	private TrainingRepository trainings;
	@Autowired
	private TrainingSessionRepository sessions;
	@Autowired
	private EnrollmentRepository enrollments;
	@Autowired
	private FolderRepository folders;
	@Autowired
	private DocumentRepository documents;
	@Autowired
	private AuditLogRepository auditLogs;

	private AppUser teacher;
	private AppUser otherTeacher;
	private AppUser enrolled;
	private AppUser outsider;
	private AppUser admin;
	private Folder folder;

	private AppUser user(String name, String role) {
		return users.save(new AppUser(name, "F", "L", name + "@example.org", "x", roles.findByLabel(role).orElseThrow()));
	}

	@BeforeEach
	void setUp() {
		for (String label : new String[] { "SUPER_ADMIN", "ADMIN", "TEACHER", "STUDENT" }) {
			if (roles.findByLabel(label).isEmpty()) {
				roles.save(new Role(label));
			}
		}
		teacher = user("teach", "TEACHER");
		otherTeacher = user("teach2", "TEACHER");
		enrolled = user("stu", "STUDENT");
		outsider = user("out", "STUDENT");
		admin = user("adm", "ADMIN");
		Training training = trainings.save(new Training("T", "t-doc", "RNCP 6"));
		TrainingSession session = sessions.save(new TrainingSession(LocalDate.now().plusDays(9), null, "X", "OPEN", training));
		enrollments.save(new Enrollment(enrolled.getId(), session.getId(), LocalDate.now(), "ACTIVE"));
		folder = folders.save(new Folder("Cours", training, teacher.getId(), LocalDateTime.now()));
	}

	private static RequestPostProcessor as(AppUser u) {
		return SecurityMockMvcRequestPostProcessors.user(String.valueOf(u.getId())).roles(u.getRole().getLabel());
	}

	private String form(boolean published, String visibility) {
		return "{\"title\":\"Syllabus\",\"category\":\"PEDAGOGICAL\",\"folderId\":" + folder.getId() + ",\"visibility\":["
				+ visibility + "],\"published\":" + published + "}";
	}

	private org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder upload(String path, String data, String fileName, byte[] bytes) {
		var request = multipart(path);
		request.file(new MockMultipartFile("data", "", MediaType.APPLICATION_JSON_VALUE, data.getBytes(StandardCharsets.UTF_8)));
		request.file(new MockMultipartFile("file", fileName, "application/octet-stream", bytes));
		return request;
	}

	private Integer publish(AppUser by, boolean published, String visibility) throws Exception {
		String body = mockMvc.perform(withCsrf(upload("/api/documents", form(published, visibility), "syllabus.pdf", PDF)).with(as(by)))
				.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
		return Integer.valueOf(body.replaceAll(".*\"id\":(\\d+).*", "$1"));
	}

	@Test
	void anonymousAndStudentsCannotUpload() throws Exception {
		mockMvc.perform(get("/api/documents")).andExpect(status().isUnauthorized());
		mockMvc.perform(withCsrf(upload("/api/documents", form(true, "\"STUDENT\""), "a.pdf", PDF)).with(as(enrolled))).andExpect(status().isForbidden());
	}

	@Test
	void uploadRejectsBadTypeFakeContentAndTooLargeFiles() throws Exception {
		mockMvc.perform(withCsrf(upload("/api/documents", form(true, "\"STUDENT\""), "run.exe", PDF)).with(as(teacher))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(upload("/api/documents", form(true, "\"STUDENT\""), "fake.pdf", "not a pdf".getBytes(StandardCharsets.UTF_8))).with(as(teacher))).andExpect(status().isBadRequest());
		byte[] big = new byte[21 * 1024 * 1024];
		System.arraycopy(PDF, 0, big, 0, PDF.length);
		mockMvc.perform(withCsrf(upload("/api/documents", form(true, "\"STUDENT\""), "big.pdf", big)).with(as(teacher))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(upload("/api/documents", form(true, "\"HACKER\""), "a.pdf", PDF)).with(as(teacher))).andExpect(status().isBadRequest());
	}

	@Test
	void enrolledStudentSeesAndDownloadsAPublishedSharedDocumentOthersGet404() throws Exception {
		Integer id = publish(teacher, true, "\"STUDENT\"");
		mockMvc.perform(get("/api/documents").with(as(enrolled))).andExpect(jsonPath("$.length()").value(1));
		mockMvc.perform(get("/api/documents/" + id + "/download").with(as(enrolled))).andExpect(status().isOk())
				.andExpect(header().string("Content-Type", "application/pdf"))
				.andExpect(header().string("X-Content-Type-Options", "nosniff"))
				.andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.startsWith("attachment")));
		assertEquals(1, documents.findById(id).orElseThrow().getDownloadCount());
		assertTrue(auditLogs.findAll().stream().anyMatch(a -> a.getAction().equals("DOCUMENT_DOWNLOADED")));
		mockMvc.perform(get("/api/documents").with(as(outsider))).andExpect(jsonPath("$.length()").value(0));
		mockMvc.perform(get("/api/documents/" + id + "/download").with(as(outsider))).andExpect(status().isNotFound());
	}

	@Test
	void unpublishedDocumentIsHiddenFromStudentsAndOtherTeachersButNotFromAdmin() throws Exception {
		Integer id = publish(teacher, false, "\"STUDENT\",\"TEACHER\"");
		mockMvc.perform(get("/api/documents/" + id + "/download").with(as(enrolled))).andExpect(status().isNotFound());
		mockMvc.perform(get("/api/documents/" + id + "/download").with(as(otherTeacher))).andExpect(status().isNotFound());
		mockMvc.perform(get("/api/documents/" + id + "/download").with(as(teacher))).andExpect(status().isOk());
		mockMvc.perform(get("/api/documents/" + id + "/download").with(as(admin))).andExpect(status().isOk());
	}

	@Test
	void onlyOwnerOrAdminDeletes() throws Exception {
		Integer id = publish(teacher, true, "\"TEACHER\"");
		mockMvc.perform(withCsrf(delete("/api/documents/" + id)).with(as(otherTeacher))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(delete("/api/documents/" + id)).with(as(enrolled))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(delete("/api/documents/" + id)).with(as(teacher))).andExpect(status().isNoContent());
		mockMvc.perform(withCsrf(delete("/api/documents/" + id)).with(as(admin))).andExpect(status().isNotFound());
	}

	@Test
	void mediaIsAdminOnlyAndAcceptsOnlyRealImagesAndPdf() throws Exception {
		String data = "{\"name\":\"Logo\",\"category\":\"General\"}";
		mockMvc.perform(get("/api/admin/media").with(as(teacher))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(upload("/api/admin/media", data, "logo.png", PNG)).with(as(teacher))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(upload("/api/admin/media", data, "logo.svg", "<svg onload=alert(1)/>".getBytes(StandardCharsets.UTF_8))).with(as(admin))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(upload("/api/admin/media", data, "logo.png", "GIF89a".getBytes(StandardCharsets.UTF_8))).with(as(admin))).andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(upload("/api/admin/media", data, "logo.png", PNG)).with(as(admin))).andExpect(status().isCreated());
		mockMvc.perform(get("/api/admin/media").with(as(admin))).andExpect(jsonPath("$.length()").value(1));
	}

	@Test
	void foldersAreListedForSignedInUsersAndCreatedByStaffOnly() throws Exception {
		mockMvc.perform(get("/api/folders").with(as(enrolled))).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
		String body = "{\"name\":\"TD\",\"trainingId\":" + folder.getTraining().getId() + "}";
		mockMvc.perform(withCsrf(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/folders").contentType(MediaType.APPLICATION_JSON).content(body)).with(as(enrolled))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/folders").contentType(MediaType.APPLICATION_JSON).content(body)).with(as(teacher))).andExpect(status().isCreated());
	}

	private String folderBody(String name, Integer parentId) {
		return "{\"name\":\"" + name + "\",\"trainingId\":" + folder.getTraining().getId() + (parentId == null ? "" : ",\"parentId\":" + parentId) + "}";
	}

	@Test
	void folderPageIs403WhenNotEnrolled404WhenUnknownAndShowsPathAndDocumentsWhenEnrolled() throws Exception {
		Integer docId = publish(teacher, true, "\"STUDENT\"");
		mockMvc.perform(get("/api/folders/" + folder.getId()).with(as(outsider))).andExpect(status().isForbidden());
		mockMvc.perform(get("/api/folders/999999").with(as(enrolled))).andExpect(status().isNotFound());
		mockMvc.perform(get("/api/folders/" + folder.getId()).with(as(enrolled))).andExpect(status().isOk())
				.andExpect(jsonPath("$.path.length()").value(1)).andExpect(jsonPath("$.documents[0].id").value(docId))
				.andExpect(jsonPath("$.documents[0].authorName").value("F L")).andExpect(jsonPath("$.canManage").value(false));
		mockMvc.perform(get("/api/folders").with(as(outsider))).andExpect(jsonPath("$.length()").value(0));
		mockMvc.perform(get("/api/folders/" + folder.getId()).with(as(teacher))).andExpect(jsonPath("$.canManage").value(true));
	}

	@Test
	void withdrawnStudentLosesAccessToTheFolderAndItsDocuments() throws Exception {
		Integer docId = publish(teacher, true, "\"STUDENT\"");
		enrollments.findByIdUserId(enrolled.getId()).forEach(e -> e.setStatus("WITHDRAWN"));
		enrollments.flush();
		mockMvc.perform(get("/api/folders/" + folder.getId()).with(as(enrolled))).andExpect(status().isForbidden());
		mockMvc.perform(get("/api/documents/" + docId + "/download").with(as(enrolled))).andExpect(status().isNotFound());
	}

	@Test
	void subfoldersAreCreatedOnlyInOwnFoldersAndTeachersDepositOnlyInTheirOwn() throws Exception {
		var post = org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/folders");
		mockMvc.perform(withCsrf(post.contentType(MediaType.APPLICATION_JSON).content(folderBody("TD", folder.getId()))).with(as(otherTeacher))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/folders").contentType(MediaType.APPLICATION_JSON).content(folderBody("TD", folder.getId()))).with(as(teacher))).andExpect(status().isCreated()).andExpect(jsonPath("$.parentId").value(folder.getId()));
		mockMvc.perform(withCsrf(upload("/api/documents", form(true, "\"STUDENT\""), "a.pdf", PDF)).with(as(otherTeacher))).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(upload("/api/documents", form(true, "\"STUDENT\""), "a.pdf", PDF)).with(as(admin))).andExpect(status().isCreated());
		mockMvc.perform(get("/api/folders/" + folder.getId()).with(as(teacher))).andExpect(jsonPath("$.children.length()").value(1));
	}

	@Test
	void mediaAcceptsPdfBrochures() throws Exception {
		mockMvc.perform(withCsrf(upload("/api/admin/media", "{\"name\":\"Plaquette\",\"category\":\"Plaquettes\"}", "plaquette.pdf", PDF)).with(as(admin))).andExpect(status().isCreated());
	}

	@Autowired
	private org.springframework.jdbc.core.JdbcTemplate jdbc;

	private Integer newMedia(boolean publicAccess) throws Exception {
		String body = mockMvc.perform(withCsrf(upload("/api/admin/media", "{\"name\":\"Logo\",\"category\":\"General\",\"publicAccess\":" + publicAccess + "}", "logo.png", PNG)).with(as(admin)))
				.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
		return Integer.valueOf(body.replaceAll(".*\"id\":([0-9]+).*", "$1"));
	}

	private String mediaBody(boolean publicAccess) {
		return "{\"name\":\"Logo\",\"category\":\"General\",\"publicAccess\":" + publicAccess + "}";
	}

	@Test
	void mediaIsPrivateByDefaultAndServedWithoutLoginOnlyOnceMadePublic() throws Exception {
		Integer id = newMedia(false);
		mockMvc.perform(get("/api/media/" + id)).andExpect(status().isNotFound());
		mockMvc.perform(withCsrf(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/admin/media/" + id).contentType(MediaType.APPLICATION_JSON).content(mediaBody(true))).with(as(admin))).andExpect(status().isOk());
		mockMvc.perform(get("/api/media/" + id)).andExpect(status().isOk()).andExpect(header().string("X-Content-Type-Options", "nosniff"))
				.andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.startsWith("inline")));
		mockMvc.perform(get("/api/media/999999")).andExpect(status().isNotFound());
	}

	@Test
	void aMediaLinkedToATrainingCannotBeDeletedOrMadePrivate() throws Exception {
		Integer id = newMedia(true);
		jdbc.update("update training set brochure_path = ? where slug = ?", "media:" + id, "t-doc");
		mockMvc.perform(withCsrf(delete("/api/admin/media/" + id)).with(as(admin))).andExpect(status().isConflict());
		mockMvc.perform(withCsrf(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/admin/media/" + id).contentType(MediaType.APPLICATION_JSON).content(mediaBody(false))).with(as(admin))).andExpect(status().isConflict());
		jdbc.update("update training set brochure_path = null where slug = ?", "t-doc");
		mockMvc.perform(withCsrf(delete("/api/admin/media/" + id)).with(as(admin))).andExpect(status().isNoContent());
	}
}
