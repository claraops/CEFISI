package fr.upec.cefisi.contact;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class ContactDtos {

	private ContactDtos() {
	}

	/** What a visitor sends. `website` is a trap field: a human never fills it. No status, date or id can be sent. */
	public record ContactForm(@NotBlank @Size(min = 2, max = 100) String name,
			@NotBlank @Email @Size(max = 255) String email,
			@Pattern(regexp = "^$|^[0-9+().\\s-]{6,20}$", message = "must be a valid phone number") String phone,
			@NotBlank @Size(max = 150) String subject, @NotBlank @Size(min = 20, max = 4000) String message,
			@AssertTrue(message = "must be accepted") boolean consent, @Size(max = 200) String website) {
	}

	public record StatusRequest(@Pattern(regexp = "NEW|READ|ARCHIVED", message = "must be NEW, READ or ARCHIVED") String status) {
	}

	public record MessageDto(Integer id, String name, String email, String phone, String subject, String message,
			LocalDateTime sentAt, String status, LocalDateTime handledAt) {

		static MessageDto of(ContactMessage m) {
			return new MessageDto(m.getId(), m.getName(), m.getEmail(), m.getPhone(), m.getSubject(), m.getMessage(),
					m.getSentAt(), m.getStatus(), m.getHandledAt());
		}
	}

	public record MessagePageDto(List<MessageDto> content, int page, int size, long totalElements, int totalPages,
			long unread) {
	}

	public record UnreadDto(long unread) {
	}
}
