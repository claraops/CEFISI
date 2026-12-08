package fr.upec.cefisi.role;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.role.RoleDtos.RoleDto;
import fr.upec.cefisi.role.RoleDtos.RoleMatrixDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RoleServiceTests {

	@Mock
	private RoleRepository roles;
	@Mock
	private PermissionRepository permissions;
	@Mock
	private AuditService audit;
	@InjectMocks
	private RoleService service;

	@Test
	void matrixListsEveryPermissionAndRoleWithItsCodes() {
		Permission read = new Permission("DOCUMENT_READ", "Read");
		ReflectionTestUtils.setField(read, "id", 1);
		Role teacher = new Role("TEACHER");
		ReflectionTestUtils.setField(teacher, "id", 3);
		teacher.getPermissions().add(read);
		Role superAdmin = new Role("SUPER_ADMIN");
		ReflectionTestUtils.setField(superAdmin, "id", 1);
		when(permissions.findAll()).thenReturn(List.of(read));
		when(roles.findAll()).thenReturn(List.of(teacher, superAdmin));

		RoleMatrixDto matrix = service.getMatrix();

		assertEquals(1, matrix.permissions().size());
		assertEquals(2, matrix.roles().size());
		RoleDto teacherRow = matrix.roles().stream().filter(r -> r.label().equals("TEACHER")).findFirst().orElseThrow();
		assertEquals(List.of("DOCUMENT_READ"), teacherRow.permissions());
		assertTrue(teacherRow.editable());
		assertFalse(matrix.roles().stream().filter(r -> r.label().equals("SUPER_ADMIN")).findFirst().orElseThrow().editable());
	}

	@Test
	void updateReplacesPermissionsAndRecordsAnAuditEntry() {
		Permission read = new Permission("DOCUMENT_READ", "Read");
		Permission manage = new Permission("DOCUMENT_MANAGE_OWN", "Manage");
		Role teacher = new Role("TEACHER");
		teacher.getPermissions().add(read);
		when(roles.findById(3)).thenReturn(Optional.of(teacher));
		when(permissions.findByCodeIn(Set.of("DOCUMENT_MANAGE_OWN"))).thenReturn(List.of(manage));

		RoleDto result = service.updatePermissions(3, Set.of("DOCUMENT_MANAGE_OWN"));

		assertEquals(List.of("DOCUMENT_MANAGE_OWN"), result.permissions());
		verify(roles).save(teacher);
		verify(audit).record(anyString(), anyString(), anyString(), anyString(), org.mockito.ArgumentMatchers.eq("DOCUMENT_READ"),
				org.mockito.ArgumentMatchers.eq("DOCUMENT_MANAGE_OWN"));
	}

	@Test
	void updateOfUnknownRoleIsNotFound() {
		when(roles.findById(99)).thenReturn(Optional.empty());

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> service.updatePermissions(99, Set.of()));

		assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
	}

	@Test
	void superAdminPermissionsCannotBeChanged() {
		when(roles.findById(1)).thenReturn(Optional.of(new Role("SUPER_ADMIN")));

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> service.updatePermissions(1, Set.of()));

		assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
		verify(roles, never()).save(any());
		verify(audit, never()).record(anyString(), anyString(), anyString(), anyString());
	}

	@Test
	void unknownPermissionCodeIsRejected() {
		when(roles.findById(3)).thenReturn(Optional.of(new Role("TEACHER")));
		when(permissions.findByCodeIn(Set.of("NOPE"))).thenReturn(List.of());

		ResponseStatusException error = assertThrows(ResponseStatusException.class,
				() -> service.updatePermissions(3, Set.of("NOPE")));

		assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
		verify(roles, never()).save(any());
	}
}
