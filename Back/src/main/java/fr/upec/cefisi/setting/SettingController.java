package fr.upec.cefisi.setting;

import fr.upec.cefisi.setting.SettingDtos.SettingDto;
import fr.upec.cefisi.setting.SettingDtos.SettingsDto;
import fr.upec.cefisi.setting.SettingDtos.UpdateSettingRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/settings")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class SettingController {

	private final SettingService service;

	public SettingController(SettingService service) {
		this.service = service;
	}

	@GetMapping
	public SettingsDto list() {
		return service.list();
	}

	@PutMapping("/{key}")
	public SettingDto update(@PathVariable String key, @Valid @RequestBody UpdateSettingRequest request) {
		return service.update(key, request.value());
	}
}
