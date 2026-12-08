package fr.upec.cefisi.formation;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import fr.upec.cefisi.common.NotFoundException;

@Service
public class TrainingService {

	private final TrainingRepository repository;

	private final TrainingSessionRepository sessionRepository;

	public TrainingService(TrainingRepository repository, TrainingSessionRepository sessionRepository) {
		this.repository = repository;
		this.sessionRepository = sessionRepository;
	}

	public List<Training> list() {
		return repository.findAllByOrderByIdAsc();
	}

	public List<Training> listPublished() {
		return repository.findAllByOrderByIdAsc().stream().filter(Training::isPublished).toList();
	}

	public Training create(Training payload) {
		Training entity = new Training();
		EntityMerger.copy(payload, entity, "id");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("formation"));
		}
		if (isBlank(entity.getUpdatedAt())) {
			entity.setUpdatedAt(Ids.now());
		}
		return repository.save(entity);
	}

	public Training update(String slug, Training payload) {
		Training entity = find(slug);
		EntityMerger.copy(payload, entity, "id", "externalId");
		entity.setExternalId(slug);
		entity.setUpdatedAt(Ids.now());
		return repository.save(entity);
	}

	public void delete(String slug) {
		Training entity = find(slug);
		sessionRepository.deleteAll(sessionRepository.findByFormationSlug(slug));
		repository.delete(entity);
	}

	public Training find(String slug) {
		return repository.findByExternalId(slug)
			.orElseThrow(() -> new NotFoundException("Formation introuvable : " + slug));
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}
}
