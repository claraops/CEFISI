package fr.upec.cefisi.audit;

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

/** Entrée du journal d'audit affichée dans le back-office. */
@Entity
@Table(name = "audit_log")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class JournalEntry {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_log")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true, length = 60)
	@JsonProperty("id")
	private String externalId;

	@Column(length = 30)
	private String type;

	@Column(length = 200)
	private String action;

	@Column(name = "target", length = 255)
	private String cible;

	@Column(name = "actor_external_id", length = 60)
	private String acteurId;

	@Column(name = "actor_name", length = 150)
	private String acteurNom;

	@Column(name = "created_at", length = 40)
	private String creeLe;

	@Column(name = "status", length = 20)
	private String statut;
}
