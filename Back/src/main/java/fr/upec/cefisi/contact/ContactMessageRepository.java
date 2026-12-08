package fr.upec.cefisi.contact;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {

	java.util.Optional<ContactMessage> findByExternalId(String externalId);

	List<ContactMessage> findAllByOrderByRecuLeDesc();
}
