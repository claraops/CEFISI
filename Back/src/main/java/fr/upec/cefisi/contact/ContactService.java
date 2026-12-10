package fr.upec.cefisi.contact;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.common.TooManyAttemptsException;
import fr.upec.cefisi.contact.ContactDtos.ContactForm;
import fr.upec.cefisi.contact.ContactDtos.MessageDto;
import fr.upec.cefisi.contact.ContactDtos.MessagePageDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Set;

@Service
public class ContactService {

	/** Same list as the contact form of the site; anything else is refused. */
	static final Set<String> SUBJECTS = Set.of("Demande d’information", "Candidature", "Financement",
			"Entreprise et partenariat", "Autre demande");

	private final ContactMessageRepository messages;
	private final ContactRateLimiter limiter;
	private final AuditService audit;
	private final Clock clock;

	public ContactService(ContactMessageRepository messages, ContactRateLimiter limiter, AuditService audit,
			Clock clock) {
		this.messages = messages;
		this.limiter = limiter;
		this.audit = audit;
		this.clock = clock;
	}

	/** The trap field filled means a robot: answer as if it worked, store nothing. */
	@Transactional
	public void submit(ContactForm form, String ip) {
		if (form.website() != null && !form.website().isBlank()) {
			return;
		}
		long wait = limiter.tryAcquire(ip);
		if (wait > 0) {
			throw new TooManyAttemptsException("Too many messages, try again later", wait);
		}
		if (!SUBJECTS.contains(form.subject())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown subject");
		}
		String phone = form.phone() == null || form.phone().isBlank() ? null : form.phone().trim();
		ContactMessage saved = messages.save(new ContactMessage(form.name().trim(), form.email().trim(), phone,
				form.subject(), form.message().trim(), LocalDateTime.now(clock)));
		// Never the content of the message or the identity of the sender in the history.
		audit.recordAs("visitor", "CONTACT_MESSAGE_RECEIVED", "contact-message", String.valueOf(saved.getId()),
				saved.getSubject());
	}

	@Transactional(readOnly = true)
	public MessagePageDto search(String status, String q, int page, int size) {
		String normalized = q == null || q.isBlank() ? null
				: "%" + q.trim().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
		Page<ContactMessage> result = messages.search(status, normalized,
				PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "sentAt")));
		return new MessagePageDto(result.getContent().stream().map(MessageDto::of).toList(), result.getNumber(),
				result.getSize(), result.getTotalElements(), result.getTotalPages(), messages.countByStatus("NEW"));
	}

	@Transactional(readOnly = true)
	public long unread() {
		return messages.countByStatus("NEW");
	}

	@Transactional
	public MessageDto setStatus(Integer id, String status) {
		ContactMessage message = find(id);
		String before = message.getStatus();
		message.setStatus(status, LocalDateTime.now(clock));
		if (!before.equals(status)) {
			audit.record("CONTACT_MESSAGE_STATUS_CHANGED", "contact-message", String.valueOf(id), message.getSubject(),
					before, status);
		}
		return MessageDto.of(message);
	}

	@Transactional
	public void delete(Integer id) {
		ContactMessage message = find(id);
		messages.delete(message);
		audit.record("CONTACT_MESSAGE_DELETED", "contact-message", String.valueOf(id), message.getSubject());
	}

	private ContactMessage find(Integer id) {
		return messages.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found"));
	}
}
