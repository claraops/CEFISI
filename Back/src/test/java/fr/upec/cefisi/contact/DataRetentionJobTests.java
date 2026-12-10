package fr.upec.cefisi.contact;

import fr.upec.cefisi.auth.LoginLog;
import fr.upec.cefisi.auth.LoginLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@Transactional
class DataRetentionJobTests {

	@Autowired
	private DataRetentionJob job;
	@Autowired
	private ContactMessageRepository messages;
	@Autowired
	private LoginLogRepository loginLogs;

	@Test
	void purgeDeletesOnlyDataOlderThanTheRetentionPeriod() {
		messages.deleteAll();
		loginLogs.deleteAll();
		LocalDateTime now = LocalDateTime.now();
		messages.save(new ContactMessage("Old", "old@example.org", null, "Sujet", "Un ancien message de contact.", now.minusMonths(13)));
		messages.save(new ContactMessage("Recent", "new@example.org", null, "Sujet", "Un message de contact recent.", now.minusMonths(2)));
		loginLogs.save(new LoginLog("10.0.0.1", now.minusMonths(13), "FAILURE", false, null));
		loginLogs.save(new LoginLog("10.0.0.2", now.minusDays(3), "FAILURE", false, null));

		job.purge();

		assertEquals(1, messages.count());
		assertEquals("Recent", messages.findAll().get(0).getName());
		assertEquals(1, loginLogs.count());
	}
}
