package fr.upec.cefisi.intranet;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MediaRepository extends JpaRepository<MediaEntity, Long> {

	java.util.Optional<MediaEntity> findByExternalId(String externalId);

	List<MediaEntity> findAllByOrderByCreeLeDesc();
}
