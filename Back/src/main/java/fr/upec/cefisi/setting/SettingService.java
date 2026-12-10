package fr.upec.cefisi.setting;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.setting.SettingDtos.SettingDto;
import fr.upec.cefisi.setting.SettingDtos.SettingsDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Reads settings: the table value (editable without redeploy) overrides the default from application.properties. */
@Service
public class SettingService {

	static final List<SettingDefinition> DEFINITIONS = List.of(
			SettingDefinition.url("site.application-url", "links"),
			SettingDefinition.url("site.info-meeting-url", "links"),
			new SettingDefinition("site.key-figures", "figures", SettingDefinition.Type.FIGURES, 0, 0),
			new SettingDefinition("site.partners", "figures", SettingDefinition.Type.PARTNERS, 0, 0),
			SettingDefinition.text("site.name", "site", 100),
			SettingDefinition.text("site.tagline", "site", 200),
			SettingDefinition.text("site.email", "site", 150),
			SettingDefinition.text("site.phone", "site", 30),
			SettingDefinition.text("site.whatsapp", "site", 30),
			SettingDefinition.text("site.address", "site", 200),
			SettingDefinition.decimal("site.latitude", "site", -90, 90),
			SettingDefinition.decimal("site.longitude", "site", -180, 180),
			SettingDefinition.url("site.linkedin-url", "site"),
			SettingDefinition.bool("site.banner-active", "site"),
			SettingDefinition.text("site.banner-text", "site", 250),
			SettingDefinition.bool("site.maintenance", "site"),
			SettingDefinition.integer("login.max-failures", "security", 1, 20),
			SettingDefinition.integer("login.failure-window-minutes", "security", 1, 1440),
			SettingDefinition.integer("login.lockout-minutes", "security", 1, 1440),
			SettingDefinition.integer("upload.max-file-size-mb", "uploads", 1, 1024));

	private final SettingRepository repository;
	private final AuditService audit;
	private final Environment environment;
	private final int uploadCeilingMb;

	public SettingService(SettingRepository repository, AuditService audit, Environment environment,
			@Value("${app.upload.ceiling-mb:25}") int uploadCeilingMb) {
		this.repository = repository;
		this.audit = audit;
		this.environment = environment;
		this.uploadCeilingMb = uploadCeilingMb;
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

	/** Whitelist read by the public home page: never the login or upload settings. */
	@Transactional(readOnly = true)
	public SettingDtos.PublicSettingsDto publicSettings() {
		return new SettingDtos.PublicSettingsDto(valueOf("site.application-url"), valueOf("site.info-meeting-url"),
				KeyFigures.parse(valueOf("site.key-figures")), Partners.parse(valueOf("site.partners")), site());
	}

	private SettingDtos.SiteDto site() {
		return new SettingDtos.SiteDto(valueOf("site.name"), valueOf("site.tagline"), valueOf("site.email"),
				valueOf("site.phone"), valueOf("site.whatsapp"), valueOf("site.address"),
				decimalOf("site.latitude"), decimalOf("site.longitude"), valueOf("site.linkedin-url"),
				Boolean.parseBoolean(valueOf("site.banner-active")), valueOf("site.banner-text"),
				Boolean.parseBoolean(valueOf("site.maintenance")));
	}

	private Double decimalOf(String key) {
		try {
			return Double.valueOf(valueOf(key));
		}
		catch (NumberFormatException e) {
			return null;
		}
	}

	private String valueOf(String key) {
		return repository.findById(key).map(Setting::getValue).orElse(environment.getProperty(key, ""));
	}

	@Transactional(readOnly = true)
	public SettingsDto list() {
		Map<String, String> stored = new java.util.HashMap<>();
		repository.findAll().forEach(s -> stored.put(s.getKey(), s.getValue()));
		List<SettingDto> settings = DEFINITIONS.stream().map(d -> {
			String defaultValue = environment.getProperty(d.key(), "");
			boolean number = d.type() == SettingDefinition.Type.INT;
			Integer max = !number ? null
					: Integer.valueOf(d.key().equals("upload.max-file-size-mb") ? Math.min(d.max(), uploadCeilingMb) : d.max());
			return new SettingDto(d.key(), d.group(), d.type().name(), stored.getOrDefault(d.key(), defaultValue),
					defaultValue, number ? Integer.valueOf(d.min()) : null, max);
		}).toList();
		return new SettingsDto(settings, uploadCeilingMb);
	}

	@Transactional
	public SettingDto update(String key, String value) {
		SettingDefinition definition = DEFINITIONS.stream().filter(d -> d.key().equals(key)).findFirst()
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown setting"));
		Optional<String> error = definition.validate(value, uploadCeilingMb);
		if (error.isPresent()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, error.get());
		}
		String clean = value.trim();
		String previous = repository.findById(key).map(Setting::getValue)
				.orElse(environment.getProperty(key, ""));
		repository.save(new Setting(key, clean));
		audit.record("SETTING_UPDATED", "setting", key, key, previous, clean);
		return list().settings().stream().filter(s -> s.key().equals(key)).findFirst().orElseThrow();
	}
}
