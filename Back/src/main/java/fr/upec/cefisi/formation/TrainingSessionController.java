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
@RequestMapping("/api/sessions")
public class TrainingSessionController {

	private final TrainingSessionService service;

	public TrainingSessionController(TrainingSessionService service) {
		this.service = service;
	}

	@GetMapping
	public List<TrainingSession> list() {
		return service.list();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public TrainingSession create(@RequestBody TrainingSession payload) {
		return service.create(payload);
	}

	@PutMapping("/{id}")
	public TrainingSession update(@PathVariable String id, @RequestBody TrainingSession payload) {
		return service.update(id, payload);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable String id) {
		service.delete(id);
	}
}
