package fr.upec.cefisi.content;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import fr.upec.cefisi.common.NotFoundException;

@Service
public class TeamMemberService {

	private final TeamMemberRepository repository;

	public TeamMemberService(TeamMemberRepository repository) {
		this.repository = repository;
	}

	public List<TeamMember> list() {
		return repository.findAllByOrderByOrdreAsc();
	}

	public List<TeamMember> listPublished() {
		return repository.findByPublieTrueOrderByOrdreAsc();
	}

	public TeamMember create(TeamMember payload) {
		TeamMember entity = new TeamMember();
		EntityMerger.copy(payload, entity, "id");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("membre"));
		}
		if (entity.getOrdre() == null) {
			entity.setOrdre(list().size() + 1);
		}
		return repository.save(entity);
	}

	public TeamMember update(String externalId, TeamMember payload) {
		TeamMember entity = find(externalId);
		EntityMerger.copy(payload, entity, "id", "externalId");
		entity.setExternalId(externalId);
		return repository.save(entity);
	}

	public void delete(String externalId) {
		repository.delete(find(externalId));
	}

	public TeamMember find(String externalId) {
		return repository.findByExternalId(externalId)
			.orElseThrow(() -> new NotFoundException("Membre introuvable : " + externalId));
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}
}
