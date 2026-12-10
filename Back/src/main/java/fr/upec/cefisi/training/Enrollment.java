package fr.upec.cefisi.training;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.io.Serializable;
import java.time.LocalDate;

/** A user enrolled in a session; only read here to compute the places left. */
@Entity
@Table(name = "enrollment")
public class Enrollment {

	@Embeddable
	public record EnrollmentId(@Column(name = "id_user") Integer userId, @Column(name = "id_session") Integer sessionId)
			implements Serializable {
	}

	@EmbeddedId
	private EnrollmentId id;

	@Column(name = "enrolled_on", nullable = false)
	private LocalDate enrolledOn;

	@Column(nullable = false, length = 30)
	private String status;

	protected Enrollment() {
	}

	public Enrollment(Integer userId, Integer sessionId, LocalDate enrolledOn, String status) {
		this.id = new EnrollmentId(userId, sessionId);
		this.enrolledOn = enrolledOn;
		this.status = status;
	}

	public EnrollmentId getId() {
		return id;
	}

	public java.time.LocalDate getEnrolledOn() {
		return enrolledOn;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public String getStatus() {
		return status;
	}
}
