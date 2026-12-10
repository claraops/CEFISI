package fr.upec.cefisi.contact;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Integer> {

	@Query("""
			select m from ContactMessage m
			where (:status is null or m.status = :status)
			  and (:q is null or lower(m.name) like :q escape '!' or lower(m.email) like :q escape '!'
			       or lower(m.subject) like :q escape '!' or lower(m.message) like :q escape '!')
			""")
	Page<ContactMessage> search(@Param("status") String status, @Param("q") String q, Pageable pageable);

	long countByStatus(String status);

	long deleteBySentAtBefore(java.time.LocalDateTime limit);
}
