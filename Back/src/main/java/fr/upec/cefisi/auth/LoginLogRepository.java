package fr.upec.cefisi.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface LoginLogRepository extends JpaRepository<LoginLog, Integer> {

	/** Latest success or unlock of the user: failures before it no longer count. */
	@Query("select max(l.loggedAt) from LoginLog l where l.user = :user and l.result in ('SUCCESS', 'UNLOCK')")
	LocalDateTime latestReset(@Param("user") AppUser user);

	/** Time of the latest failure that triggered a lockout. */
	@Query("select max(l.loggedAt) from LoginLog l where l.user = :user and l.blocked = true")
	LocalDateTime latestBlocked(@Param("user") AppUser user);

	@Query("select count(l) from LoginLog l where l.user = :user and l.result = 'FAILURE' and l.loggedAt > :since")
	long countFailuresSince(@Param("user") AppUser user, @Param("since") LocalDateTime since);
}
