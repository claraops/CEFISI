package fr.upec.cefisi.training;

import fr.upec.cefisi.training.TrainingDtos.PublishRequest;
import fr.upec.cefisi.training.TrainingDtos.TrainingDto;
import fr.upec.cefisi.training.TrainingDtos.TrainingForm;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/trainings")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminTrainingController {

	private final TrainingService service;

	public AdminTrainingController(TrainingService service) {
		this.service = service;
	}

	@GetMapping
	public List<TrainingDto> list() {
		return service.listAdmin();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public TrainingDto create(@Valid @RequestBody TrainingForm form) {
		return service.create(form);
	}

	@PutMapping("/{slug}")
	public TrainingDto update(@PathVariable String slug, @Valid @RequestBody TrainingForm form) {
		return service.update(slug, form);
	}

	@PatchMapping("/{slug}/published")
	public TrainingDto publish(@PathVariable String slug, @RequestBody PublishRequest request) {
		return service.setPublished(slug, request.published());
	}

	@DeleteMapping("/{slug}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable String slug) {
		service.delete(slug);
	}
}
