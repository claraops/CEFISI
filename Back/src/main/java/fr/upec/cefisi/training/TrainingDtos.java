package fr.upec.cefisi.training;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class TrainingDtos {

	private TrainingDtos() {
	}

	public record BlockForm(@NotBlank @Size(max = 60) String id, @NotBlank @Size(max = 150) String title,
			@Size(max = 1000) String description) {
	}

	/** Everything an admin can edit. The slug is only read on creation. */
	public record TrainingForm(@NotBlank @Size(max = 150) String title,
			@Size(max = 100) @Pattern(regexp = "^$|^[a-z0-9]+(-[a-z0-9]+)*$", message = "must be lowercase letters, digits and dashes") String slug,
			@NotBlank @Size(max = 50) String level, @Size(max = 100) String shortTitle, @Size(max = 255) String tagline,
			@Size(max = 5000) String description, @Size(max = 80) String levelBadge, @Size(max = 255) String duration,
			@Size(max = 80) String durationBadge, @Size(max = 100) String price, @Size(max = 2000) String funding,
			@Size(max = 255) String certification, @Size(max = 20) List<@Size(max = 300) String> objectives,
			@Size(max = 20) List<@Size(max = 300) String> targetAudience,
			@Size(max = 20) List<@Size(max = 300) String> prerequisites,
			@Size(max = 20) List<@Size(max = 300) String> outcomes,
			@Size(max = 20) List<@Size(max = 300) String> evaluation, @Size(max = 20) List<@Valid BlockForm> blocks,
			@Pattern(regexp = "^(sky|teal|amber|violet)?$", message = "must be sky, teal, amber or violet") String coverAccent,
			@Pattern(regexp = "^$|^media:[0-9]{1,9}$", message = "must be empty or media:{id}") String brochure,
			Boolean featured, Boolean published) {

		static TrainingForm of(Training t) {
			return new TrainingForm(t.getTitle(), t.getSlug(), t.getLevel(), t.getShortTitle(), t.getTagline(),
					t.getDescription(), t.getLevelBadge(), t.getDuration(), t.getDurationBadge(), t.getPrice(),
					t.getFunding(), t.getCertification(), t.getObjectives(), t.getTargetAudience(),
					t.getPrerequisites(), t.getOutcomes(), t.getEvaluation(),
					t.getBlocks().stream().map(b -> new BlockForm(b.id(), b.title(), b.description())).toList(),
					t.getCoverAccent(), t.getBrochure(), t.isFeatured(), t.isPublished());
		}
	}

	public record PublishRequest(boolean published) {
	}

	/** An upcoming session as the public sees it: no enrolled person, only the places left. */
	public record SessionLiteDto(Integer id, LocalDate startDate, LocalDate endDate, String location, String mode,
			String status, String note, Integer placesLeft) {
	}

	public record TrainingDto(Integer id, String slug, String title, String shortTitle, String tagline,
			String description, String level, String levelBadge, String duration, String durationBadge, String price,
			String funding, String certification, List<String> objectives, List<String> targetAudience,
			List<String> prerequisites, List<String> outcomes, List<String> evaluation, List<FormationBlock> blocks,
			String coverAccent, String brochure, boolean featured, boolean published, String status, LocalDateTime updatedAt,
			List<SessionLiteDto> sessions) {
	}
}
