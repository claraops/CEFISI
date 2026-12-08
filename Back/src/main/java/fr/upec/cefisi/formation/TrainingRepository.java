package fr.upec.cefisi.formation;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TrainingRepository extends JpaRepository<Training, Long> {

	java.util.Optional<Training> findByExternalId(String externalId);

	List<Training> findAllByOrderByIdAsc();
}
