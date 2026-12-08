package fr.upec.cefisi.training;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.training.TrainingDtos.TrainingForm;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TrainingServiceTests {

	private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-12-08T10:00:00Z"), ZoneOffset.UTC);

	@Mock
	private TrainingRepository trainings;
	@Mock
	private TrainingSessionRepository sessions;
	@Mock
	private EnrollmentRepository enrollments;
	@Mock
	private AuditService audit;

	@Mock
	private fr.upec.cefisi.document.MediaLinks links;

	private TrainingService service() {
		return new TrainingService(trainings, sessions, enrollments, audit, CLOCK, links);
	}

	private static TrainingForm form(String title, String slug) {
		return new TrainingForm(title, slug, "RNCP 6", null, null, null, null, null, null, null, null, null,
				List.of(" goal "), List.of(), List.of(), List.of(), List.of(), List.of(), "sky", null, false, true);
	}

	@Test
	void slugIsBuiltFromTheTitleWithoutAccents() {
		assertEquals("concepteur-developpeur-d-applications", TrainingService.slugify("Concepteur Développeur d'Applications"));
		assertEquals("", TrainingService.slugify("???"));
	}

	@Test
	void createUsesTheGivenSlugAndAuditsTheNewValue() {
		when(trainings.existsBySlug("cda")).thenReturn(false);

		var created = service().create(form("CDA", "cda"));

		assertEquals("cda", created.slug());
		assertEquals(List.of("goal"), created.objectives());
		verify(audit).record(eq("TRAINING_CREATED"), eq("training"), eq("cda"), eq("CDA"), isNull(), anyString());
	}

	@Test
	void createRefusesAnExistingSlug() {
		when(trainings.existsBySlug("cda")).thenReturn(true);

		ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service().create(form("CDA", "cda")));

		assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
		verify(trainings, never()).save(any());
	}

	@Test
	void createRefusesATitleThatGivesNoSlug() {
		ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service().create(form("???", "")));

		assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
	}

	@Test
	void unpublishedTrainingIsNotFoundForThePublic() {
		Training draft = new Training("Draft", "draft", "RNCP 6");
		draft.setPublished(false, java.time.LocalDateTime.now(CLOCK));
		when(trainings.findBySlug("draft")).thenReturn(Optional.of(draft));

		assertEquals(HttpStatus.NOT_FOUND,
				assertThrows(ResponseStatusException.class, () -> service().getPublic("draft")).getStatusCode());
	}

	@Test
	void deleteIsRefusedWhileSessionsExist() {
		Training training = new Training("CDA", "cda", "RNCP 6");
		when(trainings.findBySlug("cda")).thenReturn(Optional.of(training));
		when(sessions.existsByTraining(training)).thenReturn(true);

		ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service().delete("cda"));

		assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
		verify(trainings, never()).delete(any());
	}

	@Test
	void deleteAuditsTheOldValue() {
		Training training = new Training("CDA", "cda", "RNCP 6");
		when(trainings.findBySlug("cda")).thenReturn(Optional.of(training));
		when(sessions.existsByTraining(training)).thenReturn(false);

		service().delete("cda");

		verify(audit).record(eq("TRAINING_DELETED"), eq("training"), eq("cda"), eq("CDA"), anyString(), isNull());
	}
}
