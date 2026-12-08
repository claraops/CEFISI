package fr.upec.cefisi.setting;

import org.springframework.stereotype.Service;

/** Reads a setting: the table value (editable without redeploy) overrides the default. */
@Service
public class SettingService {

	private final SettingRepository repository;

	public SettingService(SettingRepository repository) {
		this.repository = repository;
	}

	public int getInt(String key, int defaultValue) {
		return repository.findById(key).map(Setting::getValue).map(String::trim).map(value -> {
			try {
				return Integer.parseInt(value);
			}
			catch (NumberFormatException e) {
				return defaultValue;
			}
		}).orElse(defaultValue);
	}
}
