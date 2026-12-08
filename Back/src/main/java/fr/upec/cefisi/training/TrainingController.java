package fr.upec.cefisi.training;

import fr.upec.cefisi.training.TrainingDtos.TrainingDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Public catalogue (declared public in SecurityConfig): published trainings only. */
@RestController
public class TrainingController {

	private final TrainingService service;

	public TrainingController(TrainingService service) {
		this.service = service;
	}

	@GetMapping("/api/trainings")
	public List<TrainingDto> list(@RequestParam(required = false) String q, @RequestParam(required = false) String level) {
		return service.listPublic(q, level);
	}

	@GetMapping("/api/trainings/{slug}")
	public TrainingDto get(@PathVariable String slug) {
		return service.getPublic(slug);
	}
}
