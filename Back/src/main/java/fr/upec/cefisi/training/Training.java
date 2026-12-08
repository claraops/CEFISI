package fr.upec.cefisi.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "training")
public class Training {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_training")
	private Integer id;

	@Column(nullable = false, length = 150)
	private String title;

	@Column(nullable = false, unique = true, length = 100)
	private String slug;

	@Column(nullable = false, length = 50)
	private String level;

	protected Training() {
	}

	public Training(String title, String slug, String level) {
		this.title = title;
		this.slug = slug;
		this.level = level;
	}

	public Integer getId() {
		return id;
	}

	public String getTitle() {
		return title;
	}

	public String getSlug() {
		return slug;
	}

	public String getLevel() {
		return level;
	}
}
