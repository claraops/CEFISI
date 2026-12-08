package fr.upec.cefisi.training;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class SessionAdminDtos {

	private SessionAdminDtos() {
	}

	public record SessionForm(@NotBlank @Size(max = 100) String trainingSlug, @NotNull LocalDate startDate,
			LocalDate endDate, @Size(max = 150) String location,
			@NotNull @Pattern(regexp = "OPEN|WAITLIST|FULL", message = "must be OPEN, WAITLIST or FULL") String status,
			@NotNull @Pattern(regexp = "ONSITE|HYBRID|REMOTE", message = "must be ONSITE, HYBRID or REMOTE") String mode,
			@Min(0) @Max(500) int capacity, @Size(max = 255) String note, Boolean published) {
	}

	/** Admin view: enrolled is counted, never typed in. */
	public record AdminSessionDto(Integer id, String trainingSlug, String trainingTitle, LocalDate startDate,
			LocalDate endDate, String location, String status, String mode, int capacity, long enrolled, String note,
			boolean published) {
	}
}
