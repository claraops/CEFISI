package fr.upec.cefisi.formation;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import fr.upec.cefisi.common.NotFoundException;

@Service
public class TrainingSessionService {

	private final TrainingSessionRepository repository;

	public TrainingSessionService(TrainingSessionRepository repository) {
		this.repository = repository;
	}

	public List<TrainingSession> list() {
		return repository.findAllByOrderByDateAsc();
	}

	public List<TrainingSession> listPublished() {
		return repository.findByPublishedTrueOrderByDateAsc();
	}

	public TrainingSession create(TrainingSession payload) {
		TrainingSession entity = new TrainingSession();
		EntityMerger.copy(payload, entity, "id");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("session"));
		}
		if (isBlank(entity.getStatut())) {
			entity.setStatut("ouverte");
		}
		if (isBlank(entity.getDate())) {
			entity.setDate(Ids.today());
		}
		if (entity.getPlaces() == null) {
			entity.setPlaces(0);
		}
		if (entity.getInscrits() == null) {
			entity.setInscrits(0);
		}
		entity.setUpdatedAt(isBlank(entity.getUpdatedAt()) ? Ids.now() : entity.getUpdatedAt());
		return repository.save(entity);
	}

	public TrainingSession update(String externalId, TrainingSession payload) {
		TrainingSession entity = find(externalId);
		EntityMerger.copy(payload, entity, "id", "externalId");
		entity.setExternalId(externalId);
		entity.setUpdatedAt(Ids.now());
		return repository.save(entity);
	}

	public void delete(String externalId) {
		repository.delete(find(externalId));
	}

	public TrainingSession find(String externalId) {
		return repository.findByExternalId(externalId)
			.orElseThrow(() -> new NotFoundException("Session introuvable : " + externalId));
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}
}
