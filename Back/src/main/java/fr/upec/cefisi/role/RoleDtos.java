package fr.upec.cefisi.role;

import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.Set;

public final class RoleDtos {

	private RoleDtos() {
	}

	public record PermissionDto(String code, String description) {
	}

	public record RoleDto(Integer id, String label, boolean editable, List<String> permissions) {
	}

	/** The whole role x permission matrix: all permissions (columns) and every role with its codes (rows). */
	public record RoleMatrixDto(List<PermissionDto> permissions, List<RoleDto> roles) {
	}

	public record UpdatePermissionsRequest(@NotNull Set<String> permissions) {
	}
}
