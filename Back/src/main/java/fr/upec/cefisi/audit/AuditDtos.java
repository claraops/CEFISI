package fr.upec.cefisi.audit;

import java.time.LocalDateTime;
import java.util.List;

public final class AuditDtos {

	private AuditDtos() {
	}

	public record AuditEntryDto(Integer id, String actor, String action, String targetType, String targetId,
			String detail, String before, String after, LocalDateTime createdAt) {

		static AuditEntryDto of(AuditLog log) {
			return new AuditEntryDto(log.getId(), log.getActor(), log.getAction(), log.getTargetType(),
					log.getTargetId(), log.getDetail(), log.getBeforeValue(), log.getAfterValue(), log.getCreatedAt());
		}
	}

	public record AuditPageDto(List<AuditEntryDto> content, int page, int size, long totalElements, int totalPages) {
	}
}
