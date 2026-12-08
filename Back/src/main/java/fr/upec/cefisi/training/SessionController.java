package fr.upec.cefisi.training;

import fr.upec.cefisi.training.SessionDtos.NextSessionDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Public route (declared in SecurityConfig): the home page lists the next sessions without a login. */
@RestController
public class SessionController {

	private final SessionService service;

	public SessionController(SessionService service) {
		this.service = service;
	}

	@GetMapping("/api/sessions/next")
	public List<NextSessionDto> next(@RequestParam(required = false) Integer limit) {
		return service.next(limit);
	}
}
