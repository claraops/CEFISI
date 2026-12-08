package fr.upec.cefisi.intranet;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<DocumentEntity, Long> {

	java.util.Optional<DocumentEntity> findByExternalId(String externalId);

	List<DocumentEntity> findAllByOrderByMajLeDesc();
}
