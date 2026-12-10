package fr.upec.cefisi.training;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.training.TrainingDtos.SessionLiteDto;
import fr.upec.cefisi.training.TrainingDtos.TrainingDto;
import fr.upec.cefisi.training.TrainingDtos.TrainingForm;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import java.text.Normalizer;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class TrainingService {

	private static final JsonMapper MAPPER = JsonMapper.builder().build();

	private final TrainingRepository trainings;
	private final TrainingSessionRepository sessions;
	private final EnrollmentRepository enrollments;
	private final AuditService audit;
	private final Clock clock;

	private final fr.upec.cefisi.document.MediaLinks links;

	public TrainingService(TrainingRepository trainings, TrainingSessionRepository sessions,
			EnrollmentRepository enrollments, AuditService audit, Clock clock, fr.upec.cefisi.document.MediaLinks links) {
		this.links = links;
		this.trainings = trainings;
		this.sessions = sessions;
		this.enrollments = enrollments;
		this.audit = audit;
		this.clock = clock;
	}

	/** Public catalogue: published trainings only, optionally filtered by a search text and a level badge. */
	@Transactional(readOnly = true)
	public List<TrainingDto> listPublic(String query, String level) {
		String needle = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
		return trainings.findByPublishedTrueOrderByFeaturedDescIdAsc().stream()
				.filter(t -> level == null || level.isBlank() || level.equals(t.getLevelBadge()))
				.filter(t -> needle.isEmpty() || searchable(t).contains(needle)).map(this::toDto).toList();
	}

	/** An unpublished training does not exist for the public. */
	@Transactional(readOnly = true)
	public TrainingDto getPublic(String slug) {
		return trainings.findBySlug(slug).filter(Training::isPublished).map(this::toDto).orElseThrow(this::notFound);
	}

	@Transactional(readOnly = true)
	public List<TrainingDto> listAdmin() {
		return trainings.findAllByOrderByIdAsc().stream().map(this::toDto).toList();
	}

	@Transactional
	public TrainingDto create(TrainingForm form) {
		String slug = form.slug() == null || form.slug().isBlank() ? slugify(form.title()) : form.slug();
		if (slug.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A slug cannot be built from this title");
		}
		if (trainings.existsBySlug(slug)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This slug is already used");
		}
		links.requirePublic(form.brochure());
		Training training = new Training(form.title().trim(), slug, form.level().trim());
		training.apply(form, LocalDateTime.now(clock));
		trainings.save(training);
		audit.record("TRAINING_CREATED", "training", slug, training.getTitle(), null, snapshot(training));
		return toDto(training);
	}

	@Transactional
	public TrainingDto update(String slug, TrainingForm form) {
		Training training = trainings.findBySlug(slug).orElseThrow(this::notFound);
		links.requirePublic(form.brochure());
		String before = snapshot(training);
		training.apply(form, LocalDateTime.now(clock));
		audit.record("TRAINING_UPDATED", "training", slug, training.getTitle(), before, snapshot(training));
		return toDto(training);
	}

	@Transactional
	public TrainingDto setPublished(String slug, boolean published) {
		Training training = trainings.findBySlug(slug).orElseThrow(this::notFound);
		String before = snapshot(training);
		training.setPublished(published, LocalDateTime.now(clock));
		audit.record(published ? "TRAINING_PUBLISHED" : "TRAINING_UNPUBLISHED", "training", slug, training.getTitle(),
				before, snapshot(training));
		return toDto(training);
	}

	@Transactional
	public void delete(String slug) {
		Training training = trainings.findBySlug(slug).orElseThrow(this::notFound);
		if (sessions.existsByTraining(training)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Delete or move the sessions of this training first");
		}
		String before = snapshot(training);
		trainings.delete(training);
		audit.record("TRAINING_DELETED", "training", slug, training.getTitle(), before, null);
	}

	private TrainingDto toDto(Training t) {
		List<SessionLiteDto> upcoming = sessions
				.findByTrainingAndPublishedTrueAndStartDateGreaterThanEqualOrderByStartDateAscIdAsc(t,
						LocalDate.now(clock))
				.stream().map(this::toLite).toList();
		return new TrainingDto(t.getId(), t.getSlug(), t.getTitle(), t.getShortTitle(), t.getTagline(),
				t.getDescription(), t.getLevel(), t.getLevelBadge(), t.getDuration(), t.getDurationBadge(),
				t.getPrice(), t.getFunding(), t.getCertification(), t.getObjectives(), t.getTargetAudience(),
				t.getPrerequisites(), t.getOutcomes(), t.getEvaluation(), t.getBlocks(), t.getCoverAccent(),
				t.getBrochure(), t.isFeatured(), t.isPublished(), upcoming.isEmpty() ? "SOON" : "OPEN", t.getUpdatedAt(), upcoming);
	}

	private SessionLiteDto toLite(TrainingSession s) {
		Integer placesLeft = s.getCapacity() > 0
				? (int) Math.max(0, s.getCapacity() - enrollments.countByIdSessionIdAndStatusNot(s.getId(), "WITHDRAWN"))
				: null;
		return new SessionLiteDto(s.getId(), s.getStartDate(), s.getEndDate(), s.getLocation(), s.getMode(),
				s.getRecruitmentStatus(), s.getNote(), placesLeft);
	}

	private static String searchable(Training t) {
		return String.join(" ", t.getTitle(), String.valueOf(t.getShortTitle()), String.valueOf(t.getTagline()),
				String.valueOf(t.getLevelBadge()), String.join(" ", t.getOutcomes())).toLowerCase(Locale.ROOT);
	}

	static String slugify(String title) {
		String ascii = Normalizer.normalize(title, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
		String slug = ascii.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
		return slug.length() > 100 ? slug.substring(0, 100).replaceAll("-$", "") : slug;
	}

	/** JSON of the editable fields, shown as before and after in the history. */
	private static String snapshot(Training t) {
		return MAPPER.writeValueAsString(TrainingForm.of(t));
	}

	private ResponseStatusException notFound() {
		return new ResponseStatusException(HttpStatus.NOT_FOUND, "Training not found");
	}
}
