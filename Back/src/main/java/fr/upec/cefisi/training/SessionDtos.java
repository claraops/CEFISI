package fr.upec.cefisi.training;

import java.time.LocalDate;

public final class SessionDtos {

	private SessionDtos() {
	}

	public record TrainingSummaryDto(Integer id, String slug, String title, String level) {
	}

	/** Public data only: no enrolled user, no personal information. */
	public record NextSessionDto(Integer id, LocalDate startDate, LocalDate endDate, String location, String status,
			TrainingSummaryDto training) {

		static NextSessionDto of(TrainingSession session) {
			Training training = session.getTraining();
			return new NextSessionDto(session.getId(), session.getStartDate(), session.getEndDate(),
					session.getLocation(), session.getRecruitmentStatus(),
					new TrainingSummaryDto(training.getId(), training.getSlug(), training.getTitle(), training.getLevel()));
		}
	}
}
