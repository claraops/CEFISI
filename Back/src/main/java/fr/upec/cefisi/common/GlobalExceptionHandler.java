package fr.upec.cefisi.common;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<ApiError> status(ResponseStatusException e, HttpServletRequest request) {
		return body(e.getStatusCode(), e.getReason(), request);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiError> validation(MethodArgumentNotValidException e, HttpServletRequest request) {
		Map<String, String> fields = new LinkedHashMap<>();
		e.getBindingResult().getFieldErrors().forEach(f -> fields.putIfAbsent(f.getField(), f.getDefaultMessage()));
		ApiError error = new ApiError(Instant.now(), 400, "Bad Request", "Validation failed", request.getRequestURI(),
				fields, null);
		return ResponseEntity.badRequest().body(error);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ApiError> unreadable(HttpMessageNotReadableException e, HttpServletRequest request) {
		return body(HttpStatus.BAD_REQUEST, "Malformed request body", request);
	}

	@ExceptionHandler(TooManyAttemptsException.class)
	public ResponseEntity<ApiError> tooMany(TooManyAttemptsException e, HttpServletRequest request) {
		ApiError error = new ApiError(Instant.now(), 429, "Too Many Requests", e.getMessage(), request.getRequestURI(),
				null, e.getRetryAfterSeconds());
		return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
				.header(HttpHeaders.RETRY_AFTER, String.valueOf(e.getRetryAfterSeconds())).body(error);
	}

	private static ResponseEntity<ApiError> body(HttpStatusCode status, String message, HttpServletRequest request) {
		String reason = HttpStatus.resolve(status.value()) != null ? HttpStatus.resolve(status.value()).getReasonPhrase()
				: "Error";
		return ResponseEntity.status(status)
				.body(ApiError.of(status.value(), reason, message != null ? message : reason, request.getRequestURI()));
	}
}
