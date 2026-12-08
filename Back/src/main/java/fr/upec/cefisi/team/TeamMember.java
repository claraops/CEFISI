package fr.upec.cefisi.team;

import fr.upec.cefisi.common.StringListConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.List;

@Entity
@Table(name = "team_member")
public class TeamMember {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_member")
	private Integer id;

	@Column(nullable = false, length = 100)
	private String name;

	@Column(nullable = false, length = 100)
	private String position;

	@Column(columnDefinition = "TEXT")
	private String biography;

	/** Key of a bundled portrait (front assets) or an https URL. */
	@Column(name = "photo_path", length = 255)
	private String photo;

	@Column(length = 255)
	private String focus;

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> expertise = List.of();

	@Column(nullable = false)
	private boolean leadership;

	@Column(name = "sort_order", nullable = false)
	private int sortOrder;

	@Column(nullable = false)
	private boolean published;

	protected TeamMember() {
	}

	void apply(TeamDtos.TeamForm form) {
		this.name = form.name().trim();
		this.position = form.position().trim();
		this.biography = blank(form.biography());
		this.photo = blank(form.photo());
		this.focus = blank(form.focus());
		this.expertise = form.expertise() == null ? List.of()
				: form.expertise().stream().map(String::trim).filter(v -> !v.isEmpty()).toList();
		this.leadership = Boolean.TRUE.equals(form.leadership());
		this.published = Boolean.TRUE.equals(form.published());
	}

	static TeamMember create(TeamDtos.TeamForm form, int sortOrder) {
		TeamMember member = new TeamMember();
		member.apply(form);
		member.sortOrder = sortOrder;
		return member;
	}

	void setSortOrder(int sortOrder) {
		this.sortOrder = sortOrder;
	}

	private static String blank(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}

	public Integer getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getPosition() {
		return position;
	}

	public String getBiography() {
		return biography;
	}

	public String getPhoto() {
		return photo;
	}

	public String getFocus() {
		return focus;
	}

	public List<String> getExpertise() {
		return expertise;
	}

	public boolean isLeadership() {
		return leadership;
	}

	public int getSortOrder() {
		return sortOrder;
	}

	public boolean isPublished() {
		return published;
	}
}
