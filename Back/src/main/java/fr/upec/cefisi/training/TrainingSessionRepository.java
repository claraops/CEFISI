package fr.upec.cefisi.training;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TrainingSessionRepository extends JpaRepository<TrainingSession, Integer> {

	List<TrainingSession> findByPublishedTrueAndStartDateGreaterThanEqualOrderByStartDateAscIdAsc(LocalDate from,
			Pageable page);

	List<TrainingSession> findByTrainingAndPublishedTrueAndStartDateGreaterThanEqualOrderByStartDateAscIdAsc(
			Training training, LocalDate from);

	boolean existsByTraining(Training training);

	List<TrainingSession> findAllByOrderByStartDateDescIdDesc();
}
