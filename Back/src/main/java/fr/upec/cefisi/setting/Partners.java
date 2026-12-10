package fr.upec.cefisi.setting;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

/** Home page partners, stored as a JSON array of {name, logo}. The logo is an asset key of the front or an https URL. */
public final class Partners {

	static final int MAX_ITEMS = 12;
	private static final Pattern ASSET_KEY = Pattern.compile("[A-Za-z][A-Za-z0-9]{0,49}");
	private static final JsonMapper MAPPER = JsonMapper.builder().build();

	private Partners() {
	}

	public record Partner(String name, String logo) {
	}

	static List<Partner> parse(String json) {
		try {
			return MAPPER.readValue(json, new TypeReference<List<Partner>>() {
			});
		}
		catch (RuntimeException e) {
			return List.of();
		}
	}

	static Optional<String> validate(String json) {
		try {
			List<Partner> partners = MAPPER.readValue(json, new TypeReference<List<Partner>>() {
			});
			if (partners.isEmpty() || partners.size() > MAX_ITEMS) {
				return Optional.of("Must contain between 1 and " + MAX_ITEMS + " partners");
			}
			for (Partner partner : partners) {
				if (partner.name() == null || partner.name().isBlank() || partner.name().length() > 100
						|| partner.logo() == null || !validLogo(partner.logo())) {
					return Optional.of("Each partner needs a name and a logo (asset key or https URL)");
				}
			}
			return Optional.empty();
		}
		catch (RuntimeException e) {
			return Optional.of("Must be a JSON array of {name, logo}");
		}
	}

	private static boolean validLogo(String logo) {
		return ASSET_KEY.matcher(logo).matches() || (logo.startsWith("https://") && logo.length() <= 300);
	}
}
