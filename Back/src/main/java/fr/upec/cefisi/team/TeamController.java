package fr.upec.cefisi.team;

import fr.upec.cefisi.team.TeamDtos.TeamMemberDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Public route (declared in SecurityConfig): published members only, in display order. */
@RestController
public class TeamController {

	private final TeamService service;

	public TeamController(TeamService service) {
		this.service = service;
	}

	@GetMapping("/api/team-members")
	public List<TeamMemberDto> list() {
		return service.listPublic();
	}
}
