package fr.upec.cefisi.formation;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import fr.upec.cefisi.common.FormationBlock;
import fr.upec.cefisi.common.FormationBlockListConverter;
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

/** Formation du catalogue public et du back-office. */
@Entity
@Table(name = "training")
@Getter
@Setter
@NoArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY,
		getterVisibility = JsonAutoDetect.Visibility.NONE,
		isGetterVisibility = JsonAutoDetect.Visibility.NONE,
		setterVisibility = JsonAutoDetect.Visibility.NONE)
public class Training {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_training")
	@JsonIgnore
	private Long id;

	@Column(name = "external_id", unique = true, length = 150)
	@JsonProperty("id")
	private String externalId;

	@Column(nullable = false, length = 150)
	private String title;

	@Column(name = "short_title", length = 150)
	private String shortTitle;

	@Column(columnDefinition = "TEXT")
	private String tagline;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(nullable = false, length = 50)
	private String level;

	@Column(name = "level_badge", length = 150)
	private String levelBadge;

	@Column(length = 255)
	private String duration;

	@Column(name = "duration_badge", length = 150)
	private String durationBadge;

	@Column(name = "next_session", length = 150)
	private String nextSession;

	@Column(name = "next_session_short", length = 150)
	private String nextSessionShort;

	@Column(length = 100)
	private String price;

	@Column(columnDefinition = "TEXT")
	private String funding;

	@Column(length = 20)
	private String status;

	@Column(name = "status_label", length = 150)
	private String statusLabel;

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> objectives = new ArrayList<>();

	@Convert(converter = StringListConverter.class)
	@Column(name = "target_audience", columnDefinition = "TEXT")
	private List<String> targetAudience = new ArrayList<>();

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> prerequisites = new ArrayList<>();

	@Convert(converter = FormationBlockListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<FormationBlock> blocks = new ArrayList<>();

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> outcomes = new ArrayList<>();

	@Convert(converter = StringListConverter.class)
	@Column(columnDefinition = "TEXT")
	private List<String> evaluation = new ArrayList<>();

	@Column(columnDefinition = "TEXT")
	private String certification;

	private boolean published;

	private boolean featured;

	@Column(name = "cover_accent", length = 20)
	private String coverAccent;

	@Column(name = "updated_at", length = 40)
	private String updatedAt;
}
