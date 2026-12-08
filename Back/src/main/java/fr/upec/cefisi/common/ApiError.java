package fr.upec.cefisi.common;

import java.time.Instant;
import java.util.Map;

/** The single JSON error format of the API (see Docs/04-architecture.md). */
public record ApiError(Instant timestamp, int status, String error, String message, String path,
		Map<String, String> fields, Long retryAfterSeconds) {

	public static ApiError of(int status, String error, String message, String path) {
		return new ApiError(Instant.now(), status, error, message, path, null, null);
	}
}
