package fr.upec.cefisi.contact;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** At most 5 messages per hour and per client IP, kept in memory (shortcut: lost on restart, per instance). */
@Component
public class ContactRateLimiter {

	static final int LIMIT = 5;
	static final Duration WINDOW = Duration.ofHours(1);

	private final Map<String, Deque<Instant>> hits = new ConcurrentHashMap<>();
	private final Clock clock;

	public ContactRateLimiter(Clock clock) {
		this.clock = clock;
	}

	/** Returns 0 when the call is allowed (and counted), otherwise the seconds to wait. */
	public long tryAcquire(String ip) {
		Instant now = clock.instant();
		Deque<Instant> window = hits.computeIfAbsent(ip, k -> new ArrayDeque<>());
		synchronized (window) {
			while (!window.isEmpty() && window.peekFirst().isBefore(now.minus(WINDOW))) {
				window.pollFirst();
			}
			if (window.size() >= LIMIT) {
				return Duration.between(now, window.peekFirst().plus(WINDOW)).toSeconds() + 1;
			}
			window.addLast(now);
			return 0;
		}
	}
}
