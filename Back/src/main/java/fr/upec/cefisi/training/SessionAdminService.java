package fr.upec.cefisi.training;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.training.SessionAdminDtos.AdminSessionDto;
import fr.upec.cefisi.training.SessionAdminDtos.SessionForm;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class SessionAdminService {

	private final TrainingSessionRepository sessions;
	private final TrainingRepository trainings;
	private final EnrollmentRepository enrollments;
	private final AuditService audit;

	public SessionAdminService(TrainingSessionRepository sessions, TrainingRepository trainings,
			EnrollmentRepository enrollments, AuditService audit) {
		this.sessions = sessions;
		this.trainings = trainings;
		this.enrollments = enrollments;
		this.audit = audit;
	}

	@Transactional(readOnly = true)
	public List<AdminSessionDto> list() {
		return sessions.findAllByOrderByStartDateDescIdDesc().stream().map(this::toDto).toList();
	}

	@Transactional
	public AdminSessionDto create(SessionForm form) {
		Training training = trainingOf(form);
		validate(form, 0);
		TrainingSession session = new TrainingSession(form.startDate(), form.endDate(), form.location(), form.status(),
				training);
		session.apply(form, training);
		sessions.save(session);
		audit.record("SESSION_CREATED", "session", String.valueOf(session.getId()), describe(session), null,
				snapshot(session));
		return toDto(session);
	}

	@Transactional
	public AdminSessionDto update(Integer id, SessionForm form) {
		TrainingSession session = find(id);
		Training training = trainingOf(form);
		validate(form, enrolled(session));
		String before = snapshot(session);
		session.apply(form, training);
		audit.record("SESSION_UPDATED", "session", String.valueOf(id), describe(session), before, snapshot(session));
		return toDto(session);
	}

	@Transactional
	public void delete(Integer id) {
		TrainingSession session = find(id);
		if (enrollments.countByIdSessionId(id) > 0) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Remove the enrollments of this session first");
		}
		String before = snapshot(session);
		sessions.delete(session);
		audit.record("SESSION_DELETED", "session", String.valueOf(id), describe(session), before, null);
	}

	private void validate(SessionForm form, long enrolled) {
		if (form.endDate() != null && form.endDate().isBefore(form.startDate())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The end date cannot be before the start date");
		}
		if (form.capacity() < enrolled) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"The capacity cannot be lower than the " + enrolled + " enrolled people");
		}
	}

	private Training trainingOf(SessionForm form) {
		return trainings.findBySlug(form.trainingSlug())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown training"));
	}

	private TrainingSession find(Integer id) {
		return sessions.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
	}

	private long enrolled(TrainingSession s) {
		return enrollments.countByIdSessionIdAndStatusNot(s.getId(), "CANCELLED");
	}

	private AdminSessionDto toDto(TrainingSession s) {
		return new AdminSessionDto(s.getId(), s.getTraining().getSlug(), s.getTraining().getTitle(), s.getStartDate(),
				s.getEndDate(), s.getLocation(), s.getRecruitmentStatus(), s.getMode(), s.getCapacity(), enrolled(s),
				s.getNote(), s.isPublished());
	}

	private static String describe(TrainingSession s) {
		return s.getTraining().getSlug() + " " + s.getStartDate();
	}

	/** Readable before/after text; a session holds no personal data. */
	private static String snapshot(TrainingSession s) {
		return "{\"training\":\"" + s.getTraining().getSlug() + "\",\"start\":\"" + s.getStartDate() + "\",\"end\":\""
				+ s.getEndDate() + "\",\"location\":\"" + s.getLocation() + "\",\"status\":\"" + s.getRecruitmentStatus()
				+ "\",\"mode\":\"" + s.getMode() + "\",\"capacity\":" + s.getCapacity() + ",\"published\":"
				+ s.isPublished() + "}";
	}
}
