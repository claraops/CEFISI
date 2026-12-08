package fr.upec.cefisi.audit;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

	private final AuditLogRepository repository;

	public AuditService(AuditLogRepository repository) {
		this.repository = repository;
	}

	/** Records who did what; the actor is the authenticated user of the current request. */
	public void record(String action, String targetType, String targetId, String detail) {
		record(action, targetType, targetId, detail, null, null);
	}

	/** For events with no authenticated user yet (login, password reset): the actor is given explicitly. */
	public void recordAs(String actor, String action, String targetType, String targetId, String detail) {
		repository.save(new AuditLog(actor, action, targetType, targetId, detail, null, null));
	}

	/** Same, with the value before and after the change so the history can show a comparison. */
	public void record(String action, String targetType, String targetId, String detail, String before, String after) {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		String actor = authentication != null ? authentication.getName() : "system";
		repository.save(new AuditLog(actor, action, targetType, targetId, detail, before, after));
	}
}
