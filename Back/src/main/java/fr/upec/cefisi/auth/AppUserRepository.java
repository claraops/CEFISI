package fr.upec.cefisi.auth;

import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Integer> {

	Optional<AppUser> findByUsernameIgnoreCaseOrEmailIgnoreCase(String username, String email);

	boolean existsByUsernameIgnoreCase(String username);

	boolean existsByEmailIgnoreCase(String email);

	long countByRoleLabelAndActiveTrue(String roleLabel);

	long countByActiveTrue();

	@Query("""
			select u from AppUser u
			where (:role is null or u.role.label = :role)
			  and (:onlyIds = false or u.id in :ids)
			  and (:q is null or lower(u.username) like :q escape '!' or lower(u.email) like :q escape '!'
			       or lower(u.firstName) like :q escape '!' or lower(u.lastName) like :q escape '!')
			""")
	Page<AppUser> search(@Param("role") String role, @Param("q") String q, @Param("onlyIds") boolean onlyIds,
			@Param("ids") java.util.Collection<Integer> ids, Pageable pageable);
}
