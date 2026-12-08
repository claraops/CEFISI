package fr.upec.cefisi.bootstrap;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class BootstrapController {

	private final BootstrapService service;

	public BootstrapController(BootstrapService service) {
		this.service = service;
	}

	@GetMapping("/bootstrap")
	public BootstrapResponse bootstrap() {
		return service.full();
	}

	@GetMapping("/public/bootstrap")
	public BootstrapResponse published() {
		return service.published();
	}
}
