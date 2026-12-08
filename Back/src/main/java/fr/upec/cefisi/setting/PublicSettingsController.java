package fr.upec.cefisi.setting;

import fr.upec.cefisi.setting.SettingDtos.PublicSettingsDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public route (declared in SecurityConfig): links, key figures and partners of the home page. */
@RestController
public class PublicSettingsController {

	private final SettingService service;

	public PublicSettingsController(SettingService service) {
		this.service = service;
	}

	@GetMapping("/api/settings/public")
	public PublicSettingsDto publicSettings() {
		return service.publicSettings();
	}
}
