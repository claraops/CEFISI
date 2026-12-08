package fr.upec.cefisi.dashboard;

import fr.upec.cefisi.audit.AuditDtos.AuditEntryDto;
import fr.upec.cefisi.training.SessionDtos.NextSessionDto;

import java.util.List;

public final class DashboardDtos {

	private DashboardDtos() {
	}

	/** Counters and short lists only: no personal data beyond what the audit journal already shows admins. */
	public record DashboardDto(long activeUsers, long blockedUsers, long unreadMessages, long documents,
			long publishedDocuments, List<NextSessionDto> upcomingSessions, List<AuditEntryDto> recentActivity) {
	}
}
