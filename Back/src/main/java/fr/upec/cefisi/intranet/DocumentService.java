package fr.upec.cefisi.intranet;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import fr.upec.cefisi.common.NotFoundException;

@Service
public class DocumentService {

	private final DocumentRepository repository;

	public DocumentService(DocumentRepository repository) {
		this.repository = repository;
	}

	public List<DocumentEntity> list() {
		return repository.findAllByOrderByMajLeDesc();
	}

	public DocumentEntity create(DocumentEntity payload) {
		DocumentEntity entity = new DocumentEntity();
		EntityMerger.copy(payload, entity, "id");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("doc"));
		}
		if (isBlank(entity.getCreeLe())) {
			entity.setCreeLe(Ids.now());
		}
		entity.setMajLe(Ids.now());
		if (entity.getTelechargements() == null) {
			entity.setTelechargements(0);
		}
		return repository.save(entity);
	}

	public DocumentEntity update(String externalId, DocumentEntity payload) {
		DocumentEntity entity = find(externalId);
		Integer downloads = entity.getTelechargements();
		EntityMerger.copy(payload, entity, "id", "externalId");
		entity.setExternalId(externalId);
		entity.setMajLe(Ids.now());
		if (entity.getTelechargements() == null) {
			entity.setTelechargements(downloads == null ? 0 : downloads);
		}
		return repository.save(entity);
	}

	public DocumentEntity incrementDownload(String externalId) {
		DocumentEntity entity = find(externalId);
		entity.setTelechargements((entity.getTelechargements() == null ? 0 : entity.getTelechargements()) + 1);
		return repository.save(entity);
	}

	public void delete(String externalId) {
		repository.delete(find(externalId));
	}

	public DocumentEntity find(String externalId) {
		return repository.findByExternalId(externalId)
			.orElseThrow(() -> new NotFoundException("Document introuvable : " + externalId));
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}
}
