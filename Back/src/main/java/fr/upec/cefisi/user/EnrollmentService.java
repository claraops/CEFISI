package fr.upec.cefisi.user;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.auth.AppUserRepository;
import fr.upec.cefisi.training.Enrollment;
import fr.upec.cefisi.training.EnrollmentRepository;
import fr.upec.cefisi.training.TrainingSession;
import fr.upec.cefisi.training.TrainingSessionRepository;
import fr.upec.cefisi.user.UserDtos.EnrollmentDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
public class EnrollmentService {

	private final EnrollmentRepository enrollments;
	private final AppUserRepository users;
	private final TrainingSessionRepository sessions;
	private final AuditService audit;
	private final Clock clock;

	public EnrollmentService(EnrollmentRepository enrollments, AppUserRepository users,
			TrainingSessionRepository sessions, AuditService audit, Clock clock) {
		this.enrollments = enrollments;
		this.users = users;
		this.sessions = sessions;
		this.audit = audit;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public List<EnrollmentDto> ofUser(Integer userId) {
		return enrollments.findByIdUserId(userId).stream().filter(e -> "ACTIVE".equals(e.getStatus())).map(e -> {
			TrainingSession s = sessions.findById(e.getId().sessionId()).orElseThrow();
			return new EnrollmentDto(s.getId(), s.getTraining().getId(), s.getTraining().getTitle(), s.getStartDate(),
					e.getEnrolledOn(), e.getStatus());
		}).toList();
	}

	@Transactional
	public void enroll(Integer userId, Integer sessionId) {
		AppUser user = users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		TrainingSession session = sessions.findById(sessionId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
		if (!"STUDENT".equals(user.getRole().getLabel())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Only a student can be enrolled");
		}
		Enrollment existing = enrollments.findById(new Enrollment.EnrollmentId(userId, sessionId)).orElse(null);
		if (existing != null && "ACTIVE".equals(existing.getStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Already enrolled in this session");
		}
		if (session.getCapacity() > 0 && enrollments.countByIdSessionIdAndStatusNot(sessionId, "WITHDRAWN") >= session.getCapacity()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This session is full");
		}
		if (existing != null) {
			existing.setStatus("ACTIVE");
		}
		else {
			enrollments.save(new Enrollment(userId, sessionId, LocalDate.now(clock), "ACTIVE"));
		}
		audit.record("ENROLLMENT_CREATED", "enrollment", userId + ":" + sessionId, user.getUsername() + " / " + session.getTraining().getSlug());
	}

	@Transactional
	public void withdraw(Integer userId, Integer sessionId) {
		Enrollment.EnrollmentId id = new Enrollment.EnrollmentId(userId, sessionId);
		Enrollment enrollment = enrollments.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enrollment not found"));
		if ("WITHDRAWN".equals(enrollment.getStatus())) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Enrollment not found");
		}
		enrollment.setStatus("WITHDRAWN");
		audit.record("ENROLLMENT_WITHDRAWN", "enrollment", userId + ":" + sessionId, "user " + userId + " / session " + sessionId);
	}
}
