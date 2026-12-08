package fr.upec.cefisi.team;

import fr.upec.cefisi.team.TeamDtos.OrderRequest;
import fr.upec.cefisi.team.TeamDtos.TeamForm;
import fr.upec.cefisi.team.TeamDtos.TeamMemberDto;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/team-members")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminTeamController {

	private final TeamService service;

	public AdminTeamController(TeamService service) {
		this.service = service;
	}

	@GetMapping
	public List<TeamMemberDto> list() {
		return service.listAdmin();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public TeamMemberDto create(@Valid @RequestBody TeamForm form) {
		return service.create(form);
	}

	@PutMapping("/order")
	public List<TeamMemberDto> reorder(@Valid @RequestBody OrderRequest request) {
		return service.reorder(request.ids());
	}

	@PutMapping("/{id}")
	public TeamMemberDto update(@PathVariable Integer id, @Valid @RequestBody TeamForm form) {
		return service.update(id, form);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Integer id) {
		service.delete(id);
	}
}
