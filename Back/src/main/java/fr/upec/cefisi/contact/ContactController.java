package fr.upec.cefisi.contact;

import fr.upec.cefisi.contact.ContactDtos.ContactForm;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Public route (declared in SecurityConfig): the contact form needs no login. */
@RestController
public class ContactController {

	private final ContactService service;

	public ContactController(ContactService service) {
		this.service = service;
	}

	@PostMapping("/api/contact-messages")
	@ResponseStatus(HttpStatus.CREATED)
	public void send(@Valid @RequestBody ContactForm form, HttpServletRequest request) {
		service.submit(form, request.getRemoteAddr());
	}
}
