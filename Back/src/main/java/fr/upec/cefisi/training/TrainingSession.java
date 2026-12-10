package fr.upec.cefisi.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "training_session")
public class TrainingSession {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_session")
	private Integer id;

	@Column(name = "start_date", nullable = false)
	private LocalDate startDate;

	@Column(name = "end_date")
	private LocalDate endDate;

	@Column(length = 150)
	private String location;

	/** OPEN, WAITLIST or FULL. */
	@Column(name = "recruitment_status", nullable = false, length = 30)
	private String recruitmentStatus;

	/** ONSITE, HYBRID or REMOTE. */
	@Column(nullable = false, length = 20)
	private String mode = "ONSITE";

	@Column(nullable = false)
	private int capacity;

	@Column(length = 255)
	private String note;

	@Column(nullable = false)
	private boolean published = true;

	@ManyToOne(fetch = FetchType.EAGER, optional = false)
	@JoinColumn(name = "id_training")
	private Training training;

	protected TrainingSession() {
	}

	public TrainingSession(LocalDate startDate, LocalDate endDate, String location, String recruitmentStatus,
			Training training) {
		this.startDate = startDate;
		this.endDate = endDate;
		this.location = location;
		this.recruitmentStatus = recruitmentStatus;
		this.training = training;
	}

	/** Copies the editable fields; the training is chosen by the service. */
	void apply(SessionAdminDtos.SessionForm form, Training training) {
		this.training = training;
		this.startDate = form.startDate();
		this.endDate = form.endDate();
		this.location = form.location() == null || form.location().isBlank() ? null : form.location().trim();
		this.recruitmentStatus = form.status();
		this.mode = form.mode();
		this.capacity = form.capacity();
		this.note = form.note() == null || form.note().isBlank() ? null : form.note().trim();
		this.published = Boolean.TRUE.equals(form.published());
	}

	public Integer getId() {
		return id;
	}

	public LocalDate getStartDate() {
		return startDate;
	}

	public LocalDate getEndDate() {
		return endDate;
	}

	public String getLocation() {
		return location;
	}

	public String getRecruitmentStatus() {
		return recruitmentStatus;
	}

	public String getMode() {
		return mode;
	}

	public int getCapacity() {
		return capacity;
	}

	public String getNote() {
		return note;
	}

	public boolean isPublished() {
		return published;
	}

	public Training getTraining() {
		return training;
	}
}
