package fr.upec.cefisi.document;

import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.auth.AppUserRepository;
import fr.upec.cefisi.training.EnrollmentRepository;
import fr.upec.cefisi.training.TrainingSessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * The only place that decides who sees which document. Admin: all. Teacher: own documents, plus published ones
 * shared with teachers. Student: published documents shared with students whose training they are enrolled in.
 * Anything else is a 404, never a 403, so the existence of a document does not leak.
 */
@Service
public class DocumentAccessService {

	private final AppUserRepository users;
	private final TrainingSessionRepository sessions;
	private final EnrollmentRepository enrollments;

	public DocumentAccessService(AppUserRepository users, TrainingSessionRepository sessions,
			EnrollmentRepository enrollments) {
		this.users = users;
		this.sessions = sessions;
		this.enrollments = enrollments;
	}

	public AppUser actor(Integer userId) {
		return users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account unavailable"));
	}

	public boolean canView(AppUser user, Document d) {
		String role = user.getRole().getLabel();
		if (role.equals("SUPER_ADMIN") || role.equals("ADMIN")) {
			return true;
		}
		if (role.equals("TEACHER") && d.getAuthorId().equals(user.getId())) {
			return true;
		}
		if (!d.isPublished() || !d.getVisibility().contains(role)) {
			return false;
		}
		return !role.equals("STUDENT") || enrolledInTraining(user.getId(), d.getFolder().getTraining().getId());
	}

	public boolean canManage(AppUser user, Document d) {
		String role = user.getRole().getLabel();
		return role.equals("SUPER_ADMIN") || role.equals("ADMIN")
				|| (role.equals("TEACHER") && d.getAuthorId().equals(user.getId()));
	}

	public Document viewable(AppUser user, Document d) {
		if (!canView(user, d)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found");
		}
		return d;
	}

	public Document manageable(AppUser user, Document d) {
		viewable(user, d);
		if (!canManage(user, d)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only change your own documents");
		}
		return d;
	}

	/** Only an active enrollment counts: a withdrawn one gives no access. */
	public boolean enrolledInTraining(Integer userId, Integer trainingId) {
		return enrollments.findByIdUserId(userId).stream().filter(e -> "ACTIVE".equals(e.getStatus())).anyMatch(e -> sessions.findById(e.getId().sessionId())
				.map(s -> s.getTraining().getId().equals(trainingId)).orElse(false));
	}
}
