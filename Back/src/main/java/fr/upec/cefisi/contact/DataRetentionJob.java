package fr.upec.cefisi.contact;

import fr.upec.cefisi.auth.LoginLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;

/** Applies the retention periods announced in the privacy policy: old contact messages and login logs are deleted. */
@Component
public class DataRetentionJob {

	private static final Logger LOG = LoggerFactory.getLogger(DataRetentionJob.class);

	private final ContactMessageRepository messages;
	private final LoginLogRepository loginLogs;
	private final Clock clock;
	private final int contactMonths;
	private final int loginLogMonths;

	public DataRetentionJob(ContactMessageRepository messages, LoginLogRepository loginLogs, Clock clock,
			@Value("${retention.contact-months}") int contactMonths,
			@Value("${retention.login-log-months}") int loginLogMonths) {
		this.messages = messages;
		this.loginLogs = loginLogs;
		this.clock = clock;
		this.contactMonths = contactMonths;
		this.loginLogMonths = loginLogMonths;
	}

	@Scheduled(cron = "0 30 3 * * *")
	@Transactional
	public void purge() {
		LocalDateTime now = LocalDateTime.now(clock);
		long contacts = messages.deleteBySentAtBefore(now.minusMonths(contactMonths));
		long logs = loginLogs.deleteByLoggedAtBefore(now.minusMonths(loginLogMonths));
		LOG.info("Retention purge: {} contact message(s) and {} login log(s) deleted", contacts, logs);
	}
}
