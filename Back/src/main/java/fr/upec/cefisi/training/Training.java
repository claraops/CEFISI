package fr.upec.cefisi.training;

import fr.upec.cefisi.common.StringListConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.List;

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

	@Column(name = "short_title", length = 100)
	private String shortTitle;

	@Column(length = 255)
	private String tagline;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "brochure_path", length = 255)
	private String brochure;

	@Column(name = "level_badge", length = 80)
	private String levelBadge;

	@Column(length = 255)
	private String duration;

	@Column(name = "duration_badge", length = 80)
	private String durationBadge;

	@Column(length = 100)
	private String price;

	@Column(columnDefinition = "TEXT")
	private String funding;

	@Column(length = 255)
	private String certification;

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> objectives = List.of();

	@Convert(converter = StringListConverter.class)
	@Column(name = "target_audience", columnDefinition = "TEXT")
	private List<String> targetAudience = List.of();

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> prerequisites = List.of();

	@Convert(converter = StringListConverter.class)
	@Column(name = "career_prospects", columnDefinition = "TEXT")
	private List<String> outcomes = List.of();

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> evaluation = List.of();

	@Convert(converter = FormationBlockListConverter.class)
	@Column(name = "curriculum", columnDefinition = "TEXT")
	private List<FormationBlock> blocks = List.of();

	@Column(name = "cover_accent", nullable = false, length = 10)
	private String coverAccent = "sky";

	@Column(nullable = false)
	private boolean featured;

	@Column(nullable = false)
	private boolean published;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	protected Training() {
	}

	public Training(String title, String slug, String level) {
		this.title = title;
		this.slug = slug;
		this.level = level;
		this.published = true;
	}

	/** Copies every editable field from the form; the slug never changes after creation. */
	void apply(TrainingDtos.TrainingForm form, LocalDateTime now) {
		this.title = form.title().trim();
		this.level = form.level().trim();
		this.shortTitle = blankToNull(form.shortTitle());
		this.tagline = blankToNull(form.tagline());
		this.description = blankToNull(form.description());
		this.levelBadge = blankToNull(form.levelBadge());
		this.duration = blankToNull(form.duration());
		this.durationBadge = blankToNull(form.durationBadge());
		this.price = blankToNull(form.price());
		this.funding = blankToNull(form.funding());
		this.certification = blankToNull(form.certification());
		this.objectives = clean(form.objectives());
		this.targetAudience = clean(form.targetAudience());
		this.prerequisites = clean(form.prerequisites());
		this.outcomes = clean(form.outcomes());
		this.evaluation = clean(form.evaluation());
		this.blocks = form.blocks() == null ? List.of()
				: form.blocks().stream().map(b -> new FormationBlock(b.id(), b.title().trim(),
						b.description() == null ? "" : b.description().trim())).toList();
		this.coverAccent = form.coverAccent() == null ? "sky" : form.coverAccent();
		this.brochure = blankToNull(form.brochure());
		this.featured = Boolean.TRUE.equals(form.featured());
		this.published = Boolean.TRUE.equals(form.published());
		this.updatedAt = now;
	}

	void setSlug(String slug) {
		this.slug = slug;
	}

	void setPublished(boolean published, LocalDateTime now) {
		this.published = published;
		this.updatedAt = now;
	}

	private static String blankToNull(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}

	private static List<String> clean(List<String> values) {
		return values == null ? List.of() : values.stream().map(String::trim).filter(v -> !v.isEmpty()).toList();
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

	public String getShortTitle() {
		return shortTitle;
	}

	public String getTagline() {
		return tagline;
	}

	public String getDescription() {
		return description;
	}

	public String getLevelBadge() {
		return levelBadge;
	}

	public String getDuration() {
		return duration;
	}

	public String getDurationBadge() {
		return durationBadge;
	}

	public String getPrice() {
		return price;
	}

	public String getFunding() {
		return funding;
	}

	public String getCertification() {
		return certification;
	}

	public List<String> getObjectives() {
		return objectives;
	}

	public List<String> getTargetAudience() {
		return targetAudience;
	}

	public List<String> getPrerequisites() {
		return prerequisites;
	}

	public List<String> getOutcomes() {
		return outcomes;
	}

	public List<String> getEvaluation() {
		return evaluation;
	}

	public List<FormationBlock> getBlocks() {
		return blocks;
	}

	public String getCoverAccent() {
		return coverAccent;
	}

	public String getBrochure() {
		return brochure;
	}

	public boolean isFeatured() {
		return featured;
	}

	public boolean isPublished() {
		return published;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}
}
