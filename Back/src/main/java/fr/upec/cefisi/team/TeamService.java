package fr.upec.cefisi.team;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.team.TeamDtos.TeamForm;
import fr.upec.cefisi.team.TeamDtos.TeamMemberDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TeamService {

	private static final JsonMapper MAPPER = JsonMapper.builder().build();

	private final TeamMemberRepository members;
	private final AuditService audit;

	private final fr.upec.cefisi.document.MediaLinks links;

	public TeamService(TeamMemberRepository members, AuditService audit, fr.upec.cefisi.document.MediaLinks links) {
		this.links = links;
		this.members = members;
		this.audit = audit;
	}

	@Transactional(readOnly = true)
	public List<TeamMemberDto> listPublic() {
		return members.findByPublishedTrueOrderBySortOrderAscIdAsc().stream().map(TeamMemberDto::of).toList();
	}

	@Transactional(readOnly = true)
	public List<TeamMemberDto> listAdmin() {
		return members.findAllByOrderBySortOrderAscIdAsc().stream().map(TeamMemberDto::of).toList();
	}

	@Transactional
	public TeamMemberDto create(TeamForm form) {
		links.requirePublic(form.photo());
		int next = members.findAll().stream().mapToInt(TeamMember::getSortOrder).max().orElse(0) + 1;
		TeamMember member = members.save(TeamMember.create(form, next));
		audit.record("TEAM_MEMBER_CREATED", "team-member", String.valueOf(member.getId()), member.getName(), null,
				snapshot(member));
		return TeamMemberDto.of(member);
	}

	@Transactional
	public TeamMemberDto update(Integer id, TeamForm form) {
		links.requirePublic(form.photo());
		TeamMember member = find(id);
		String before = snapshot(member);
		member.apply(form);
		audit.record("TEAM_MEMBER_UPDATED", "team-member", String.valueOf(id), member.getName(), before, snapshot(member));
		return TeamMemberDto.of(member);
	}

	@Transactional
	public void delete(Integer id) {
		TeamMember member = find(id);
		String before = snapshot(member);
		members.delete(member);
		audit.record("TEAM_MEMBER_DELETED", "team-member", String.valueOf(id), member.getName(), before, null);
	}

	/** The list must contain every member exactly once: the order is replaced atomically. */
	@Transactional
	public List<TeamMemberDto> reorder(List<Integer> ids) {
		List<TeamMember> all = members.findAll();
		Map<Integer, TeamMember> byId = all.stream().collect(Collectors.toMap(TeamMember::getId, Function.identity()));
		if (ids.size() != all.size() || !byId.keySet().equals(new HashSet<>(ids))) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The order must list every member exactly once");
		}
		String before = ids(listAdmin());
		for (int i = 0; i < ids.size(); i++) {
			byId.get(ids.get(i)).setSortOrder(i + 1);
		}
		audit.record("TEAM_REORDERED", "team-member", "order", "Team order changed", before, ids.toString());
		return ids.stream().map(id -> TeamMemberDto.of(byId.get(id))).toList();
	}

	private static String ids(List<TeamMemberDto> list) {
		return list.stream().map(TeamMemberDto::id).toList().toString();
	}

	private TeamMember find(Integer id) {
		return members.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Team member not found"));
	}

	private static String snapshot(TeamMember m) {
		return MAPPER.writeValueAsString(TeamMemberDto.of(m));
	}
}
