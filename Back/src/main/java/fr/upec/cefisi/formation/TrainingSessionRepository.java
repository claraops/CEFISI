package fr.upec.cefisi.formation;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingSessionRepository extends JpaRepository<TrainingSession, Long> {

	java.util.Optional<TrainingSession> findByExternalId(String externalId);

	List<TrainingSession> findAllByOrderByDateAsc();

	List<TrainingSession> findByPublishedTrueOrderByDateAsc();

	List<TrainingSession> findByFormationSlug(String formationSlug);
}
