package fr.upec.cefisi.document;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "media")
public class Media {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_media")
	private Integer id;

	@Column(nullable = false, length = 150)
	private String name;

	@Column(name = "file_path", nullable = false, length = 255)
	private String storedName;

	@Column(name = "media_type", nullable = false, length = 20)
	private String type;

	@Column(nullable = false, length = 50)
	private String category;

	@Column(name = "file_size", nullable = false)
	private long fileSize;

	@Column(name = "created_at", nullable = false)
	private LocalDateTime createdAt;

	@Column(name = "id_author", nullable = false)
	private Integer authorId;

	/** Off by default: only a media an admin explicitly publishes is served without login. */
	@Column(name = "is_public", nullable = false)
	private boolean publicAccess;

	protected Media() {
	}

	public Media(String name, String storedName, String type, String category, long fileSize, Integer authorId,
			LocalDateTime now) {
		this.name = name;
		this.storedName = storedName;
		this.type = type;
		this.category = category;
		this.fileSize = fileSize;
		this.authorId = authorId;
		this.createdAt = now;
	}

	public void update(String name, String category, boolean publicAccess) {
		this.name = name;
		this.category = category;
		this.publicAccess = publicAccess;
	}

	public boolean isPublicAccess() {
		return publicAccess;
	}

	public Integer getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getStoredName() {
		return storedName;
	}

	public String getType() {
		return type;
	}

	public String getCategory() {
		return category;
	}

	public long getFileSize() {
		return fileSize;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
}
