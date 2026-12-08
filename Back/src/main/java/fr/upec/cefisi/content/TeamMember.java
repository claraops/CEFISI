package fr.upec.cefisi.content;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import fr.upec.cefisi.common.StringListConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Membre de l'équipe pédagogique présenté sur le site. */
@Entity
@Table(name = "team_member")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class TeamMember {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_member")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true, length = 60)
	@JsonProperty("id")
	private String externalId;

	@Column(nullable = false, length = 100)
	private String name;

	@Column(name = "position", nullable = false, length = 100)
	private String role;

	@Column(length = 150)
	private String focus;

	@Column(name = "biography", columnDefinition = "TEXT")
	private String bio;

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> expertise = new ArrayList<>();

	@Column(name = "photo_path", length = 255)
	private String photo;

	private boolean leadership;

	@Column(name = "sort_order")
	private Integer ordre;

	@Column(name = "published")
	private boolean publie;
}
