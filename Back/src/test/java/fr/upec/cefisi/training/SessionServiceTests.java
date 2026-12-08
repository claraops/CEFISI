package fr.upec.cefisi.training;

import fr.upec.cefisi.training.SessionDtos.NextSessionDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SessionServiceTests {

	private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-12-08T10:00:00Z"), ZoneOffset.UTC);

	@Mock
	private TrainingSessionRepository sessions;

	private SessionService service() {
		return new SessionService(sessions, CLOCK);
	}

	@Test
	void usesTodayAsLowerBoundAndTheDefaultLimit() {
		Training training = new Training("MOA SI", "moa-si", "RNCP 7");
		when(sessions.findByPublishedTrueAndStartDateGreaterThanEqualOrderByStartDateAscIdAsc(any(), any()))
				.thenReturn(List.of(new TrainingSession(LocalDate.of(2026, 12, 8), null, "Creteil", "OPEN", training)));

		List<NextSessionDto> result = service().next(null);

		ArgumentCaptor<Pageable> page = ArgumentCaptor.forClass(Pageable.class);
		verify(sessions).findByPublishedTrueAndStartDateGreaterThanEqualOrderByStartDateAscIdAsc(
				org.mockito.ArgumentMatchers.eq(LocalDate.of(2026, 12, 8)), page.capture());
		assertEquals(6, page.getValue().getPageSize());
		assertEquals("moa-si", result.get(0).training().slug());
		assertEquals("OPEN", result.get(0).status());
	}

	@Test
	void noUpcomingSessionGivesAnEmptyList() {
		when(sessions.findByPublishedTrueAndStartDateGreaterThanEqualOrderByStartDateAscIdAsc(any(), any())).thenReturn(List.of());

		assertTrue(service().next(3).isEmpty());
	}

	@Test
	void limitOutsideTheBoundsIsABadRequest() {
		for (int limit : new int[] { 0, -1, 21 }) {
			ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service().next(limit));
			assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
		}
	}
}
