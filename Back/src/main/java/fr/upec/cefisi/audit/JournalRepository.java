package fr.upec.cefisi.audit;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface JournalRepository extends JpaRepository<JournalEntry, Long> {

	java.util.Optional<JournalEntry> findByExternalId(String externalId);

	List<JournalEntry> findTop250ByOrderByCreeLeDesc();
}
