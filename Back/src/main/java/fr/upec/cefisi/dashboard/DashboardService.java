package fr.upec.cefisi.dashboard;

import fr.upec.cefisi.audit.AuditQueryService;
import fr.upec.cefisi.auth.AppUserRepository;
import fr.upec.cefisi.auth.LoginLogRepository;
import fr.upec.cefisi.contact.ContactMessageRepository;
import fr.upec.cefisi.dashboard.DashboardDtos.DashboardDto;
import fr.upec.cefisi.document.DocumentRepository;
import fr.upec.cefisi.setting.SettingService;
import fr.upec.cefisi.training.SessionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;

/** Overview of the activity for admins (F15). */
@Service
public class DashboardService {

	private static final int UPCOMING_SESSIONS = 5;
	private static final int RECENT_ACTIVITY = 8;

	private final AppUserRepository users;
	private final LoginLogRepository logs;
	private final ContactMessageRepository messages;
	private final DocumentRepository documents;
	private final SessionService sessions;
	private final AuditQueryService audit;
	private final SettingService settings;
	private final Clock clock;

	public DashboardService(AppUserRepository users, LoginLogRepository logs, ContactMessageRepository messages,
			DocumentRepository documents, SessionService sessions, AuditQueryService audit, SettingService settings,
			Clock clock) {
		this.users = users;
		this.logs = logs;
		this.messages = messages;
		this.documents = documents;
		this.sessions = sessions;
		this.audit = audit;
		this.settings = settings;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public DashboardDto overview() {
		int lockoutMinutes = settings.getInt("login.lockout-minutes", 15);
		long blocked = logs.currentlyBlocked(LocalDateTime.now(clock).minusMinutes(lockoutMinutes)).size();
		return new DashboardDto(users.countByActiveTrue(), blocked, messages.countByStatus("NEW"), documents.count(),
				documents.countByPublishedTrue(), sessions.next(UPCOMING_SESSIONS),
				audit.search(null, null, null, null, null, 0, RECENT_ACTIVITY).content());
	}
}
