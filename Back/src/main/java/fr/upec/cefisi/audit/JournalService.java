package fr.upec.cefisi.audit;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;

@Service
public class JournalService {

	private final JournalRepository repository;

	public JournalService(JournalRepository repository) {
		this.repository = repository;
	}

	public List<JournalEntry> list() {
		return repository.findTop250ByOrderByCreeLeDesc();
	}

	public JournalEntry create(JournalEntry payload) {
		JournalEntry entity = new JournalEntry();
		EntityMerger.copy(payload, entity, "id");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("log"));
		}
		if (isBlank(entity.getCreeLe())) {
			entity.setCreeLe(Ids.now());
		}
		return repository.save(entity);
	}

	public void log(String type, String action, String cible, String acteurId, String acteurNom, String statut) {
		JournalEntry entry = new JournalEntry();
		entry.setType(type);
		entry.setAction(action);
		entry.setCible(cible);
		entry.setActeurId(acteurId);
		entry.setActeurNom(acteurNom);
		entry.setStatut(statut);
		entry.setCreeLe(Ids.now());
		entry.setExternalId(Ids.generate("log"));
		repository.save(entry);
	}

	public void clear() {
		repository.deleteAll();
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}
}
