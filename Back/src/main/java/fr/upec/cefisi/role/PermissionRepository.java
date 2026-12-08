package fr.upec.cefisi.role;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface PermissionRepository extends JpaRepository<Permission, Integer> {

	List<Permission> findByCodeIn(Collection<String> codes);
}
