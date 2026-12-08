package fr.upec.cefisi.contact;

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

/** Message envoyé depuis le formulaire de contact du site public. */
@Entity
@Table(name = "contact_message")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class ContactMessage {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_message")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true, length = 60)
	@JsonProperty("id")
	private String externalId;

	@Column(name = "name", nullable = false, length = 100)
	private String nom;

	@Column(nullable = false, length = 255)
	private String email;

	@Column(name = "phone", length = 50)
	private String telephone;

	@Column(name = "subject", nullable = false, length = 150)
	private String sujet;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String message;

	@Column(name = "status", length = 20)
	private String statut;

	@Column(name = "sent_at", nullable = false, length = 40)
	private String recuLe;

	@Column(name = "handled_at", length = 40)
	private String traiteLe;

	@Column(name = "reply", columnDefinition = "TEXT")
	private String reponse;

	@Column(nullable = false)
	@JsonIgnore
	private boolean consent = true;
}
