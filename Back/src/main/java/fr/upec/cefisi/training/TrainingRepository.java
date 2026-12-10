package fr.upec.cefisi.training;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TrainingRepository extends JpaRepository<Training, Integer> {

	boolean existsByBrochure(String brochure);

	Optional<Training> findBySlug(String slug);

	boolean existsBySlug(String slug);

	List<Training> findByPublishedTrueOrderByFeaturedDescIdAsc();

	List<Training> findAllByOrderByIdAsc();
}
