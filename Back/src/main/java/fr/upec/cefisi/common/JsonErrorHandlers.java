package fr.upec.cefisi.common;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

/** 401 and 403 raised by the security filters, in the same JSON format as the other errors. */
public final class JsonErrorHandlers {

	private JsonErrorHandlers() {
	}

	public static final AuthenticationEntryPoint ENTRY_POINT = (request, response, e) -> write(request, response,
			401, "Unauthorized", "Authentication required");

	public static final AccessDeniedHandler ACCESS_DENIED = (request, response, e) -> write(request, response, 403,
			"Forbidden", "Access denied");

	private static void write(HttpServletRequest request, HttpServletResponse response, int status, String error,
			String message) throws IOException {
		response.setStatus(status);
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		response.setCharacterEncoding(StandardCharsets.UTF_8.name());
		String path = request.getRequestURI().replace("\\", "\\\\").replace("\"", "\\\"");
		response.getWriter().write("{\"timestamp\":\"" + Instant.now() + "\",\"status\":" + status + ",\"error\":\""
				+ error + "\",\"message\":\"" + message + "\",\"path\":\"" + path
				+ "\",\"fields\":null,\"retryAfterSeconds\":null}");
	}
}
