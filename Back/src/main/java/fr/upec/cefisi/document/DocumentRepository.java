package fr.upec.cefisi.document;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Integer> {

	List<Document> findAllByOrderByUploadedAtDescIdDesc();

	long countByPublishedTrue();
}
