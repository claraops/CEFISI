package fr.upec.cefisi.formation;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/formations")
public class TrainingController {

	private final TrainingService service;

	public TrainingController(TrainingService service) {
		this.service = service;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public Training create(@RequestBody Training payload) {
		return service.create(payload);
	}

	@PutMapping("/{slug}")
	public Training update(@PathVariable String slug, @RequestBody Training payload) {
		return service.update(slug, payload);
	}

	@DeleteMapping("/{slug}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable String slug) {
		service.delete(slug);
	}

	@GetMapping
	public List<Training> list() {
		return service.list();
	}
}
