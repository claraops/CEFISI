package fr.upec.cefisi.contact;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "contact_message")
public class ContactMessage {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_message")
	private Integer id;

	@Column(nullable = false, length = 100)
	private String name;

	@Column(nullable = false, length = 255)
	private String email;

	@Column(length = 30)
	private String phone;

	@Column(nullable = false, length = 150)
	private String subject;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String message;

	@Column(name = "sent_at", nullable = false)
	private LocalDateTime sentAt;

	@Column(nullable = false)
	private boolean consent;

	/** NEW, READ or ARCHIVED. */
	@Column(nullable = false, length = 20)
	private String status = "NEW";

	@Column(name = "handled_at")
	private LocalDateTime handledAt;

	protected ContactMessage() {
	}

	ContactMessage(String name, String email, String phone, String subject, String message, LocalDateTime sentAt) {
		this.name = name;
		this.email = email;
		this.phone = phone;
		this.subject = subject;
		this.message = message;
		this.sentAt = sentAt;
		this.consent = true;
	}

	void setStatus(String status, LocalDateTime now) {
		this.status = status;
		this.handledAt = "NEW".equals(status) ? null : now;
	}

	public Integer getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getEmail() {
		return email;
	}

	public String getPhone() {
		return phone;
	}

	public String getSubject() {
		return subject;
	}

	public String getMessage() {
		return message;
	}

	public LocalDateTime getSentAt() {
		return sentAt;
	}

	public String getStatus() {
		return status;
	}

	public LocalDateTime getHandledAt() {
		return handledAt;
	}
}
