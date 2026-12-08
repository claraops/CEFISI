package fr.upec.cefisi.role;

import fr.upec.cefisi.role.RoleDtos.RoleDto;
import fr.upec.cefisi.role.RoleDtos.RoleMatrixDto;
import fr.upec.cefisi.role.RoleDtos.UpdatePermissionsRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/roles")
public class RoleController {

	private final RoleService service;

	public RoleController(RoleService service) {
		this.service = service;
	}

	@GetMapping
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	public RoleMatrixDto list() {
		return service.getMatrix();
	}

	@PutMapping("/{id}/permissions")
	@PreAuthorize("hasRole('SUPER_ADMIN')")
	public RoleDto updatePermissions(@PathVariable Integer id, @Valid @RequestBody UpdatePermissionsRequest request) {
		return service.updatePermissions(id, request.permissions());
	}
}
