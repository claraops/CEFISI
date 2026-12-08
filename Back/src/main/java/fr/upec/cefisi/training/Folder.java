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

import java.time.LocalDateTime;

/** Minimal mapping of the folder table: today only used to know which trainings a teacher works on. */
@Entity
@Table(name = "folder")
public class Folder {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_folder")
	private Integer id;

	@Column(nullable = false, length = 150)
	private String name;

	@Column(name = "created_at", nullable = false)
	private LocalDateTime createdAt;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "id_training")
	private Training training;

	@Column(name = "id_creator", nullable = false)
	private Integer creatorId;

	@Column(name = "id_parent_folder")
	private Integer parentId;

	protected Folder() {
	}

	public Folder(String name, Training training, Integer creatorId, LocalDateTime createdAt) {
		this(name, training, creatorId, null, createdAt);
	}

	public Folder(String name, Training training, Integer creatorId, Integer parentId, LocalDateTime createdAt) {
		this.parentId = parentId;
		this.name = name;
		this.training = training;
		this.creatorId = creatorId;
		this.createdAt = createdAt;
	}

	public Integer getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public Training getTraining() {
		return training;
	}

	public Integer getParentId() {
		return parentId;
	}

	public Integer getCreatorId() {
		return creatorId;
	}
}
