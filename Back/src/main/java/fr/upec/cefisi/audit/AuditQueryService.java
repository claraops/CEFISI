package fr.upec.cefisi.audit;

import fr.upec.cefisi.audit.AuditDtos.AuditEntryDto;
import fr.upec.cefisi.audit.AuditDtos.AuditPageDto;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Read side of the audit journal (F19): paginated, filterable, newest first. */
@Service
public class AuditQueryService {

	static final int MAX_PAGE_SIZE = 100;

	private final AuditLogRepository repository;

	public AuditQueryService(AuditLogRepository repository) {
		this.repository = repository;
	}

	@Transactional(readOnly = true)
	public AuditPageDto search(String actor, String action, String targetType, LocalDate from, LocalDate to, int page,
			int size) {
		if (page < 0 || size < 1 || size > MAX_PAGE_SIZE) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "page must be >= 0 and size between 1 and " + MAX_PAGE_SIZE);
		}
		if (from != null && to != null && from.isAfter(to)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "from must not be after to");
		}
		Specification<AuditLog> spec = (root, query, cb) -> {
			List<Predicate> predicates = new ArrayList<>();
			if (hasText(actor)) {
				predicates.add(cb.like(cb.lower(root.get("actor")), "%" + actor.trim().toLowerCase() + "%"));
			}
			if (hasText(action)) {
				predicates.add(cb.equal(root.get("action"), action.trim()));
			}
			if (hasText(targetType)) {
				predicates.add(cb.equal(root.get("targetType"), targetType.trim()));
			}
			if (from != null) {
				predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from.atStartOfDay()));
			}
			if (to != null) {
				predicates.add(cb.lessThan(root.get("createdAt"), to.plusDays(1).atStartOfDay()));
			}
			return cb.and(predicates.toArray(Predicate[]::new));
		};
		Page<AuditLog> result = repository.findAll(spec,
				PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")));
		return new AuditPageDto(result.getContent().stream().map(AuditEntryDto::of).toList(), page, size,
				result.getTotalElements(), result.getTotalPages());
	}

	@Transactional(readOnly = true)
	public AuditEntryDto get(Integer id) {
		return repository.findById(id).map(AuditEntryDto::of)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Audit entry not found"));
	}

	private static boolean hasText(String value) {
		return value != null && !value.isBlank();
	}
}
