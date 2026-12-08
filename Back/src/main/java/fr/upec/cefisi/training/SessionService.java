package fr.upec.cefisi.training;

import fr.upec.cefisi.training.SessionDtos.NextSessionDto;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
public class SessionService {

	static final int DEFAULT_LIMIT = 6;
	static final int MAX_LIMIT = 20;

	private final TrainingSessionRepository sessions;
	private final Clock clock;

	public SessionService(TrainingSessionRepository sessions, Clock clock) {
		this.sessions = sessions;
		this.clock = clock;
	}

	/** Upcoming sessions (today included), soonest first. */
	@Transactional(readOnly = true)
	public List<NextSessionDto> next(Integer limit) {
		int size = limit == null ? DEFAULT_LIMIT : limit;
		if (size < 1 || size > MAX_LIMIT) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "limit must be between 1 and " + MAX_LIMIT);
		}
		return sessions.findByPublishedTrueAndStartDateGreaterThanEqualOrderByStartDateAscIdAsc(LocalDate.now(clock), PageRequest.of(0, size))
				.stream().map(NextSessionDto::of).toList();
	}
}
