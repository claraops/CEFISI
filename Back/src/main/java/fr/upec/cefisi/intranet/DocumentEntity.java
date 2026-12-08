package fr.upec.cefisi.intranet;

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

/** Document du fonds documentaire, visible selon le rôle. */
@Entity
@Table(name = "document")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class DocumentEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_document")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true, length = 60)
	@JsonProperty("id")
	private String externalId;

	@Column(name = "title", nullable = false, length = 150)
	private String titre;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "category", length = 30)
	private String categorie;

	@Column(name = "file_name", length = 255)
	private String fichier;

	@Column(name = "file_size", length = 30)
	private String taille;

	@Column(name = "document_type", nullable = false, length = 10)
	private String type;

	@Column(name = "file_path", nullable = false, length = 255)
	private String url;

	@Convert(converter = StringListConverter.class)
	@Column(name = "visibility", columnDefinition = "TEXT")
	private List<String> visibilite = new ArrayList<>();

	@Column(name = "published")
	private boolean publie;

	@Column(name = "author_external_id", length = 60)
	private String auteurId;

	@Column(name = "uploaded_at", nullable = false, length = 40)
	private String creeLe;

	@Column(name = "updated_at", length = 40)
	private String majLe;

	@Column(name = "download_count")
	private Integer telechargements;
}
