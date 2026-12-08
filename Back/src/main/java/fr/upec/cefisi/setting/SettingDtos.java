package fr.upec.cefisi.setting;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public final class SettingDtos {

	private SettingDtos() {
	}

	public record SettingDto(String key, String group, String type, String value, String defaultValue, Integer min,
			Integer max) {
	}

	/** Settings plus the hard ceiling for uploads (the Spring multipart limit), needed to bound the form field. */
	public record SettingsDto(List<SettingDto> settings, int uploadCeilingMb) {
	}

	public record PublicSettingsDto(String applicationUrl, String infoMeetingUrl, List<KeyFigures.Figure> keyFigures,
			List<Partners.Partner> partners) {
	}

	public record UpdateSettingRequest(@NotNull String value) {
	}
}
