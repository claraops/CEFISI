package fr.upec.cefisi.formation;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Rentrée / session de formation affichée sur le site et gérée en admin. */
@Entity
@Table(name = "training_session")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class TrainingSession {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_session")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true, length = 60)
	@JsonProperty("id")
	private String externalId;

	@Column(name = "formation_slug", length = 150)
	private String formationSlug;

	@Column(name = "start_date", nullable = false, length = 20)
	private String date;

	@Column(length = 150)
	private String label;

	@Column(length = 30)
	private String mode;

	@Column(name = "places")
	private Integer places;

	@Column(name = "enrolled_count")
	private Integer inscrits;

	@Column(name = "recruitment_status", nullable = false, length = 30)
	private String statut;

	@Column(columnDefinition = "TEXT")
	private String note;

	private boolean published;

	@Column(name = "updated_at", length = 40)
	private String updatedAt;
}
