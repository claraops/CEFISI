package fr.upec.cefisi.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface LoginLogRepository extends JpaRepository<LoginLog, Integer> {

	long deleteByLoggedAtBefore(java.time.LocalDateTime limit);

	/** Latest success or unlock of the user: failures before it no longer count. */
	@Query("select max(l.loggedAt) from LoginLog l where l.user = :user and l.result in ('SUCCESS', 'UNLOCK')")
	LocalDateTime latestReset(@Param("user") AppUser user);

	/** Time of the latest failure that triggered a lockout. */
	@Query("select max(l.loggedAt) from LoginLog l where l.user = :user and l.blocked = true")
	LocalDateTime latestBlocked(@Param("user") AppUser user);

	/** Accounts locked right now: last blocking failure still inside the lockout window and no success or unlock since. */
	@Query("select l from LoginLog l join fetch l.user u where l.blocked = true and l.loggedAt > :since "
			+ "and l.loggedAt = (select max(b.loggedAt) from LoginLog b where b.user = u and b.blocked = true) "
			+ "and not exists (select r.id from LoginLog r where r.user = u and r.result in ('SUCCESS', 'UNLOCK') "
			+ "and r.loggedAt > l.loggedAt) order by l.loggedAt desc")
	List<LoginLog> currentlyBlocked(@Param("since") LocalDateTime since);

	@Query("select count(l) from LoginLog l where l.user = :user and l.result = 'FAILURE' and l.loggedAt > :since")
	long countFailuresSince(@Param("user") AppUser user, @Param("since") LocalDateTime since);
}
