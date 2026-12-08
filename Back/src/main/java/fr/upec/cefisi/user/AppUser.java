package fr.upec.cefisi.user;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Compte utilisateur. Le front manipule un identifiant texte stable
 * ({@code externalId}) alors que la base utilise une clé numérique.
 */
@Entity
@Table(name = "app_user")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class AppUser {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_user")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true)
	@JsonProperty("id")
	private String externalId;

	@Column(name = "first_name", nullable = false, length = 100)
	private String prenom;

	@Column(name = "last_name", nullable = false, length = 100)
	private String nom;

	@Column(nullable = false, length = 255)
	private String email;

	@Transient
	private String motDePasse = "";

	@Column(name = "password_hash", nullable = false, length = 255)
	@JsonIgnore
	private String passwordHash;

	@Column(name = "role_code", length = 30)
	private String role;

	@Column(name = "id_role", nullable = false)
	@JsonIgnore
	private Integer roleId;

	@Column(name = "status", length = 20)
	private String statut;

	@Column(name = "phone", length = 50)
	private String telephone;

	@Column(name = "position", length = 150)
	private String poste;

	@Column(name = "created_at", nullable = false, length = 40)
	private String creeLe;

	@Column(name = "last_login_at", length = 40)
	private String derniereConnexion;

	@Column(nullable = false, length = 255)
	@JsonIgnore
	private String username;

	@Column(nullable = false)
	@JsonIgnore
	private boolean active = true;
}
