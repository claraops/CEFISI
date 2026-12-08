package fr.upec.cefisi.training;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Enrollment.EnrollmentId> {

	long countByIdSessionIdAndStatusNot(Integer sessionId, String status);

	long countByIdSessionId(Integer sessionId);

	java.util.List<Enrollment> findByIdUserId(Integer userId);
}
