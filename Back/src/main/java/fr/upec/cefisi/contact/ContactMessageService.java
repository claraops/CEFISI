package fr.upec.cefisi.contact;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import fr.upec.cefisi.common.NotFoundException;

@Service
public class ContactMessageService {

	private final ContactMessageRepository repository;

	public ContactMessageService(ContactMessageRepository repository) {
		this.repository = repository;
	}

	public List<ContactMessage> list() {
		return repository.findAllByOrderByRecuLeDesc();
	}

	public ContactMessage create(ContactMessage payload) {
		ContactMessage entity = new ContactMessage();
		EntityMerger.copy(payload, entity, "id");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("msg"));
		}
		if (isBlank(entity.getStatut())) {
			entity.setStatut("nouveau");
		}
		if (isBlank(entity.getRecuLe())) {
			entity.setRecuLe(Ids.now());
		}
		entity.setConsent(true);
		return repository.save(entity);
	}

	public ContactMessage update(String externalId, ContactMessage payload) {
		ContactMessage entity = find(externalId);
		EntityMerger.copy(payload, entity, "id", "externalId");
		entity.setExternalId(externalId);
		return repository.save(entity);
	}

	public void delete(String externalId) {
		repository.delete(find(externalId));
	}

	public ContactMessage find(String externalId) {
		return repository.findByExternalId(externalId)
			.orElseThrow(() -> new NotFoundException("Message introuvable : " + externalId));
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}
}
