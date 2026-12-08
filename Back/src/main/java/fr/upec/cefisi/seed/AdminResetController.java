package fr.upec.cefisi.seed;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Remise à zéro des données de démonstration depuis le back-office. */
@RestController
@RequestMapping("/api/admin")
public class AdminResetController {

	private final DemoDataSeeder seeder;

	public AdminResetController(DemoDataSeeder seeder) {
		this.seeder = seeder;
	}

	@PostMapping("/reset")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void reset() {
		seeder.reset();
	}
}
