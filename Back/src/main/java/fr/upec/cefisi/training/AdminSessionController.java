package fr.upec.cefisi.training;

import fr.upec.cefisi.training.SessionAdminDtos.AdminSessionDto;
import fr.upec.cefisi.training.SessionAdminDtos.SessionForm;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/sessions")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminSessionController {

	private final SessionAdminService service;

	public AdminSessionController(SessionAdminService service) {
		this.service = service;
	}

	@GetMapping
	public List<AdminSessionDto> list() {
		return service.list();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public AdminSessionDto create(@Valid @RequestBody SessionForm form) {
		return service.create(form);
	}

	@PutMapping("/{id}")
	public AdminSessionDto update(@PathVariable Integer id, @Valid @RequestBody SessionForm form) {
		return service.update(id, form);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Integer id) {
		service.delete(id);
	}
}
