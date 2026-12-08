package fr.upec.cefisi.contact;

import fr.upec.cefisi.audit.AuditLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static fr.upec.cefisi.CsrfTestSupport.withCsrf;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ContactControllerTests {

	private static final String BODY = "{\"name\":\"Ada Lovelace\",\"email\":\"ada@example.org\",\"subject\":\"Candidature\",\"message\":\"Bonjour, je souhaite candidater a la prochaine rentree.\",\"consent\":true}";

	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private ContactMessageRepository messages;
	@Autowired
	private AuditLogRepository auditLogs;

	@BeforeEach
	void setUp() {
		messages.deleteAll();
	}

	private static RequestPostProcessor ip(String address) {
		return request -> {
			request.setRemoteAddr(address);
			return request;
		};
	}

	private int seed(String name) {
		return messages.save(new ContactMessage(name, "x@example.org", null, "Candidature", "Un message assez long pour etre valide.", LocalDateTime.now())).getId();
	}

	@Test
	void visitorSendsAMessageWithoutLoginAndItIsStoredAsNew() throws Exception {
		mockMvc.perform(withCsrf(post("/api/contact-messages").with(ip("10.0.0.1")).contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isCreated());
		var saved = messages.findAll();
		assertEquals(1, saved.size());
		assertEquals("NEW", saved.get(0).getStatus());
		var entry = auditLogs.findAll().stream().filter(a -> a.getAction().equals("CONTACT_MESSAGE_RECEIVED")).findFirst().orElseThrow();
		assertFalse(String.valueOf(entry.getDetail()).contains("Bonjour"));
	}

	@Test
	void consentIsMandatoryAndInputIsValidated() throws Exception {
		for (String bad : new String[] { BODY.replace("true", "false"), BODY.replace("ada@example.org", "nope"),
				BODY.replace("Bonjour, je souhaite candidater a la prochaine rentree.", "court"), BODY.replace("Candidature", "Sujet invente"),
				BODY.replace("\"consent\":true", "\"consent\":true,\"phone\":\"abc\"") }) {
			mockMvc.perform(withCsrf(post("/api/contact-messages").with(ip("10.0.0.2")).contentType(MediaType.APPLICATION_JSON).content(bad)))
					.andExpect(status().isBadRequest());
		}
		assertEquals(0, messages.count());
	}

	@Test
	void clientCannotChooseStatusOrDate() throws Exception {
		mockMvc.perform(withCsrf(post("/api/contact-messages").with(ip("10.0.0.3")).contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("\"consent\":true", "\"consent\":true,\"status\":\"ARCHIVED\",\"sentAt\":\"2000-01-01T00:00:00\"")))).andExpect(status().isCreated());
		var m = messages.findAll().get(0);
		assertEquals("NEW", m.getStatus());
		assertTrue(m.getSentAt().getYear() > 2000);
	}

	@Test
	void trapFieldFilledStoresNothingButAnswersCreated() throws Exception {
		mockMvc.perform(withCsrf(post("/api/contact-messages").with(ip("10.0.0.4")).contentType(MediaType.APPLICATION_JSON)
				.content(BODY.replace("\"consent\":true", "\"consent\":true,\"website\":\"http://spam.test\"")))).andExpect(status().isCreated());
		assertEquals(0, messages.count());
	}

	@Test
	void sixthMessageFromTheSameAddressIsRefusedWith429() throws Exception {
		for (int i = 0; i < 5; i++) {
			mockMvc.perform(withCsrf(post("/api/contact-messages").with(ip("10.0.0.5")).contentType(MediaType.APPLICATION_JSON).content(BODY)))
					.andExpect(status().isCreated());
		}
		mockMvc.perform(withCsrf(post("/api/contact-messages").with(ip("10.0.0.5")).contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isTooManyRequests());
		mockMvc.perform(withCsrf(post("/api/contact-messages").with(ip("10.0.0.6")).contentType(MediaType.APPLICATION_JSON).content(BODY)))
				.andExpect(status().isCreated());
	}

	@Test
	void adminRoutesNeedLogin() throws Exception {
		mockMvc.perform(get("/api/admin/contact-messages")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "STUDENT")
	void studentIsForbidden() throws Exception {
		mockMvc.perform(get("/api/admin/contact-messages")).andExpect(status().isForbidden());
		mockMvc.perform(withCsrf(delete("/api/admin/contact-messages/1"))).andExpect(status().isForbidden());
	}

	@Test
	@WithMockUser(roles = "TEACHER")
	void teacherReadsFiltersAndPagesWithABoundedSize() throws Exception {
		seed("Zoe");
		int second = seed("Yan");
		mockMvc.perform(withCsrf(patch("/api/admin/contact-messages/" + second).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"READ\"}"))).andExpect(status().isOk());
		mockMvc.perform(get("/api/admin/contact-messages").param("status", "NEW")).andExpect(jsonPath("$.content.length()").value(1)).andExpect(jsonPath("$.unread").value(1));
		mockMvc.perform(get("/api/admin/contact-messages").param("q", "yan")).andExpect(jsonPath("$.content.length()").value(1));
		mockMvc.perform(get("/api/admin/contact-messages").param("size", "100000")).andExpect(jsonPath("$.size").value(100));
		mockMvc.perform(get("/api/admin/contact-messages/unread-count")).andExpect(jsonPath("$.unread").value(1));
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminChangesStatusAndDeletesWithAudit() throws Exception {
		int id = seed("Zoe");
		mockMvc.perform(withCsrf(patch("/api/admin/contact-messages/" + id).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"ARCHIVED\"}")))
				.andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ARCHIVED"));
		mockMvc.perform(withCsrf(patch("/api/admin/contact-messages/" + id).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"BOGUS\"}")))
				.andExpect(status().isBadRequest());
		mockMvc.perform(withCsrf(delete("/api/admin/contact-messages/" + id))).andExpect(status().isNoContent());
		mockMvc.perform(withCsrf(delete("/api/admin/contact-messages/" + id))).andExpect(status().isNotFound());
		var actions = auditLogs.findAll().stream().map(a -> a.getAction()).toList();
		assertTrue(actions.containsAll(java.util.List.of("CONTACT_MESSAGE_STATUS_CHANGED", "CONTACT_MESSAGE_DELETED")));
	}
}
