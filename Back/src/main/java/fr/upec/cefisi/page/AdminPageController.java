package fr.upec.cefisi.page;

import fr.upec.cefisi.page.PageDtos.PageCreateForm;
import fr.upec.cefisi.page.PageDtos.PageDto;
import fr.upec.cefisi.page.PageDtos.PageUpdateForm;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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
@RequestMapping("/api/admin/pages")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminPageController {

	private final PageService service;

	public AdminPageController(PageService service) {
		this.service = service;
	}

	@GetMapping
	public List<PageDto> list() {
		return service.listAdmin();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public PageDto create(@Valid @RequestBody PageCreateForm form, Authentication auth) {
		return service.create(Integer.valueOf(auth.getName()), form);
	}

	@PutMapping("/{id}")
	public PageDto update(@PathVariable Integer id, @Valid @RequestBody PageUpdateForm form) {
		return service.update(id, form);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Integer id) {
		service.delete(id);
	}
}
