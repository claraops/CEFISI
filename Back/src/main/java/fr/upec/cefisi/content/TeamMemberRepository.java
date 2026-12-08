package fr.upec.cefisi.content;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TeamMemberRepository extends JpaRepository<TeamMember, Long> {

	java.util.Optional<TeamMember> findByExternalId(String externalId);

	List<TeamMember> findAllByOrderByOrdreAsc();

	List<TeamMember> findByPublieTrueOrderByOrdreAsc();
}
