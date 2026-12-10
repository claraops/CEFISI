package fr.upec.cefisi.team;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class TeamDtos {

	private TeamDtos() {
	}

	/** Portrait: a bundled key (lowercase, digits, dashes) or an https URL, nothing else (no javascript:, no data:). */
	static final String PHOTO = "^$|^[a-z0-9-]{1,80}$|^https://[^\\s\"'<>]{1,240}$|^media:[0-9]{1,9}$";

	public record TeamForm(@NotBlank @Size(max = 100) String name, @NotBlank @Size(max = 100) String position,
			@Size(max = 3000) String biography, @Pattern(regexp = PHOTO, message = "must be a portrait key, an https URL or media:{id}") @Size(max = 255) String photo,
			@Size(max = 255) String focus, @Size(max = 12) List<@Size(max = 60) String> expertise, Boolean leadership,
			Boolean published) {
	}

	public record OrderRequest(@NotEmpty @Size(max = 200) List<Integer> ids) {
	}

	public record TeamMemberDto(Integer id, String name, String position, String biography, String photo, String focus,
			List<String> expertise, boolean leadership, int sortOrder, boolean published) {

		static TeamMemberDto of(TeamMember m) {
			return new TeamMemberDto(m.getId(), m.getName(), m.getPosition(), m.getBiography(), m.getPhoto(),
					m.getFocus(), m.getExpertise(), m.isLeadership(), m.getSortOrder(), m.isPublished());
		}
	}
}
