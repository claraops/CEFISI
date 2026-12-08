package fr.upec.cefisi.content;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Ligne unique contenant les paramètres du site au format JSON. */
@Entity
@Table(name = "app_settings")
@Getter
@Setter
@NoArgsConstructor
public class AppSettings {

	@Id
	private Long id;

	@Column(columnDefinition = "TEXT")
	private String payload;

	@Column(name = "updated_at", length = 40)
	private String updatedAt;
}
