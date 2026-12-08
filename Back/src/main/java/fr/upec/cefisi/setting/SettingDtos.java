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
			List<Partners.Partner> partners, SiteDto site) {
	}

	/** Identity and contact details of the site, public by design (footer, contact page, banner, maintenance). */
	public record SiteDto(String name, String tagline, String email, String phone, String whatsapp, String address,
			Double latitude, Double longitude, String linkedinUrl, boolean bannerActive, String bannerText,
			boolean maintenance) {
	}

	public record UpdateSettingRequest(@NotNull String value) {
	}
}
