package fr.upec.cefisi.intranet;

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

/** Média de la médiathèque du back-office. */
@Entity
@Table(name = "media")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class MediaEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_media")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true, length = 60)
	@JsonProperty("id")
	private String externalId;

	@Column(name = "name", length = 150)
	private String nom;

	@Column(length = 255)
	private String url;

	@Column(length = 20)
	private String type;

	@Column(name = "category", length = 100)
	private String categorie;

	@Column(name = "size", length = 30)
	private String taille;

	@Column(name = "created_at", length = 40)
	private String creeLe;
}
