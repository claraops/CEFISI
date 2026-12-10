package fr.upec.cefisi.team;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeamMemberRepository extends JpaRepository<TeamMember, Integer> {

	boolean existsByPhoto(String photo);

	List<TeamMember> findByPublishedTrueOrderBySortOrderAscIdAsc();

	List<TeamMember> findAllByOrderBySortOrderAscIdAsc();
}
