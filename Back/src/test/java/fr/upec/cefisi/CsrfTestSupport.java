package fr.upec.cefisi;

import jakarta.servlet.http.Cookie;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/**
 * Sends the CSRF token the way the front does (XSRF-TOKEN cookie + X-XSRF-TOKEN header). Spring's csrf() test
 * post-processor is avoided on purpose: it swaps the token repository of the shared test context.
 */
public final class CsrfTestSupport {

	private static final String TOKEN = "test-csrf-token";

	private CsrfTestSupport() {
	}

	public static MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request) {
		return request.cookie(new Cookie("XSRF-TOKEN", TOKEN)).header("X-XSRF-TOKEN", TOKEN);
	}

	public static org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder withCsrf(
			org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder request) {
		return request.cookie(new Cookie("XSRF-TOKEN", TOKEN)).header("X-XSRF-TOKEN", TOKEN);
	}
}
