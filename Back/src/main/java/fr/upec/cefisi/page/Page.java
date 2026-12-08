package fr.upec.cefisi.page;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "page")
public class Page {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_page")
	private Integer id;

	@Column(nullable = false, length = 150, updatable = false)
	private String slug;

	@Column(nullable = false, length = 150)
	private String title;

	@Column(columnDefinition = "TEXT")
	private String content;

	@Column(nullable = false)
	private boolean published;

	@Column(name = "created_at", nullable = false, updatable = false)
	private LocalDateTime createdAt;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@Column(name = "id_author")
	private Integer authorId;

	protected Page() {
	}

	public Page(String slug, String title, String content, boolean published, Integer authorId, LocalDateTime now) {
		this.slug = slug;
		this.title = title;
		this.content = content;
		this.published = published;
		this.authorId = authorId;
		this.createdAt = now;
		this.updatedAt = now;
	}

	public void update(String title, String content, boolean published, LocalDateTime now) {
		this.title = title;
		this.content = content;
		this.published = published;
		this.updatedAt = now;
	}

	public Integer getId() {
		return id;
	}

	public String getSlug() {
		return slug;
	}

	public String getTitle() {
		return title;
	}

	public String getContent() {
		return content;
	}

	public boolean isPublished() {
		return published;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}
}
