package fr.upec.cefisi.intranet;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import fr.upec.cefisi.common.NotFoundException;

@Service
public class MediaService {

	private final MediaRepository repository;

	public MediaService(MediaRepository repository) {
		this.repository = repository;
	}

	public List<MediaEntity> list() {
		return repository.findAllByOrderByCreeLeDesc();
	}

	public MediaEntity create(MediaEntity payload) {
		MediaEntity entity = new MediaEntity();
		EntityMerger.copy(payload, entity, "id");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("media"));
		}
		if (isBlank(entity.getCreeLe())) {
			entity.setCreeLe(Ids.now());
		}
		return repository.save(entity);
	}

	public void delete(String externalId) {
		repository.delete(find(externalId));
	}

	public MediaEntity find(String externalId) {
		return repository.findByExternalId(externalId)
			.orElseThrow(() -> new NotFoundException("Média introuvable : " + externalId));
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}
}
