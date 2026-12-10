package fr.upec.cefisi.role;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.role.RoleDtos.PermissionDto;
import fr.upec.cefisi.role.RoleDtos.RoleDto;
import fr.upec.cefisi.role.RoleDtos.RoleMatrixDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

@Service
public class RoleService {

	private final RoleRepository roles;
	private final PermissionRepository permissions;
	private final AuditService audit;

	public RoleService(RoleRepository roles, PermissionRepository permissions, AuditService audit) {
		this.roles = roles;
		this.permissions = permissions;
		this.audit = audit;
	}

	@Transactional(readOnly = true)
	public RoleMatrixDto getMatrix() {
		List<PermissionDto> columns = permissions.findAll().stream()
				.sorted(Comparator.comparing(Permission::getId))
				.map(p -> new PermissionDto(p.getCode(), p.getDescription()))
				.toList();
		List<RoleDto> rows = roles.findAll().stream()
				.sorted(Comparator.comparing(Role::getId))
				.map(RoleService::toDto)
				.toList();
		return new RoleMatrixDto(columns, rows);
	}

	@Transactional
	public RoleDto updatePermissions(Integer roleId, Set<String> codes) {
		Role role = roles.findById(roleId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found"));
		if (!role.isEditable()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "The permissions of this role cannot be changed");
		}
		List<Permission> found = permissions.findByCodeIn(codes);
		if (found.size() != codes.size()) {
			Set<String> known = found.stream().map(Permission::getCode).collect(Collectors.toSet());
			Set<String> unknown = new TreeSet<>(codes);
			unknown.removeAll(known);
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown permissions: " + unknown);
		}
		Set<String> before = codesOf(role);
		role.getPermissions().clear();
		role.getPermissions().addAll(found);
		roles.save(role);
		audit.record("ROLE_PERMISSIONS_UPDATED", "role", String.valueOf(role.getId()),
				role.getLabel(), String.join("\n", before), String.join("\n", new TreeSet<>(codes)));
		return toDto(role);
	}

	private static RoleDto toDto(Role role) {
		return new RoleDto(role.getId(), role.getLabel(), role.isEditable(), List.copyOf(codesOf(role)));
	}

	private static TreeSet<String> codesOf(Role role) {
		return role.getPermissions().stream().map(Permission::getCode).collect(Collectors.toCollection(TreeSet::new));
	}
}
