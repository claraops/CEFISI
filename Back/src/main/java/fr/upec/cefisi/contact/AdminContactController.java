package fr.upec.cefisi.contact;

import fr.upec.cefisi.contact.ContactDtos.MessageDto;
import fr.upec.cefisi.contact.ContactDtos.MessagePageDto;
import fr.upec.cefisi.contact.ContactDtos.StatusRequest;
import fr.upec.cefisi.contact.ContactDtos.UnreadDto;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/contact-messages")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN', 'SUPER_ADMIN')")
public class AdminContactController {

	private final ContactService service;

	public AdminContactController(ContactService service) {
		this.service = service;
	}

	@GetMapping
	public MessagePageDto list(@RequestParam(required = false) String status, @RequestParam(required = false) String q,
			@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
		return service.search(status != null && status.matches("NEW|READ|ARCHIVED") ? status : null, q, page, size);
	}

	@GetMapping("/unread-count")
	public UnreadDto unread() {
		return new UnreadDto(service.unread());
	}

	@PatchMapping("/{id}")
	public MessageDto setStatus(@PathVariable Integer id, @Valid @RequestBody StatusRequest request) {
		return service.setStatus(id, request.status());
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Integer id) {
		service.delete(id);
	}
}
