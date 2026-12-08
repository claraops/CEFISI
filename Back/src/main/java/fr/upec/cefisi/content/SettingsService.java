package fr.upec.cefisi.content;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import tools.jackson.databind.ObjectMapper;

@Service
public class SettingsService {

	private static final long ROW_ID = 1L;

	private final AppSettingsRepository repository;

	private final ObjectMapper mapper = new ObjectMapper();

	public SettingsService(AppSettingsRepository repository) {
		this.repository = repository;
	}

	public Parametres get() {
		return repository.findById(ROW_ID).map((row) -> read(row.getPayload())).orElseGet(Parametres::defaults);
	}

	public Parametres update(Parametres payload) {
		Parametres current = get();
		EntityMerger.copy(payload, current);
		current.updatedAt = Ids.now();
		AppSettings row = repository.findById(ROW_ID).orElseGet(() -> {
			AppSettings created = new AppSettings();
			created.setId(ROW_ID);
			return created;
		});
		row.setPayload(write(current));
		row.setUpdatedAt(current.updatedAt);
		repository.save(row);
		return current;
	}

	public void save(Parametres parametres) {
		AppSettings row = repository.findById(ROW_ID).orElseGet(() -> {
			AppSettings created = new AppSettings();
			created.setId(ROW_ID);
			return created;
		});
		row.setPayload(write(parametres));
		row.setUpdatedAt(parametres.updatedAt);
		repository.save(row);
	}

	public void deleteAll() {
		repository.deleteAll();
	}

	private Parametres read(String payload) {
		if (payload == null || payload.isBlank()) {
			return Parametres.defaults();
		}
		try {
			return mapper.readValue(payload, Parametres.class);
		}
		catch (Exception exception) {
			return Parametres.defaults();
		}
	}

	private String write(Parametres parametres) {
		try {
			return mapper.writeValueAsString(parametres);
		}
		catch (Exception exception) {
			throw new IllegalArgumentException("Paramètres impossibles à sérialiser", exception);
		}
	}
}
