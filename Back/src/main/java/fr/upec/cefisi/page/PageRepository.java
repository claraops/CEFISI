package fr.upec.cefisi.page;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PageRepository extends JpaRepository<Page, Integer> {

	Optional<Page> findBySlugAndPublishedTrue(String slug);

	boolean existsBySlug(String slug);

	List<Page> findAllByOrderByTitleAsc();

	List<Page> findByPublishedTrueOrderByTitleAsc();
}
