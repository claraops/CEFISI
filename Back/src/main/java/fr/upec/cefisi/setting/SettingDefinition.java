package fr.upec.cefisi.setting;

import java.net.URI;
import java.util.Optional;

/** One editable setting: how to validate it and where it is shown. The default comes from application.properties. */
public record SettingDefinition(String key, String group, Type type, int min, int max) {

	public enum Type {
		INT, URL, FIGURES, PARTNERS, TEXT, BOOL, DECIMAL
	}

	public static SettingDefinition integer(String key, String group, int min, int max) {
		return new SettingDefinition(key, group, Type.INT, min, max);
	}

	/** Free text, at most max characters (may be empty). */
	public static SettingDefinition text(String key, String group, int max) {
		return new SettingDefinition(key, group, Type.TEXT, 0, max);
	}

	public static SettingDefinition bool(String key, String group) {
		return new SettingDefinition(key, group, Type.BOOL, 0, 0);
	}

	/** Decimal number between min and max (coordinates). */
	public static SettingDefinition decimal(String key, String group, int min, int max) {
		return new SettingDefinition(key, group, Type.DECIMAL, min, max);
	}

	public static SettingDefinition url(String key, String group) {
		return new SettingDefinition(key, group, Type.URL, 0, 0);
	}

	/** Returns the reason the value is refused, or empty when it is valid. */
	public Optional<String> validate(String value, int uploadCeilingMb) {
		String text = value == null ? "" : value.trim();
		return switch (type) {
			case INT -> validateInt(text, uploadCeilingMb);
			case URL -> validateUrl(text);
			case FIGURES -> KeyFigures.validate(text);
			case PARTNERS -> Partners.validate(text);
			case TEXT -> text.length() > max ? Optional.of("Must be at most " + max + " characters") : Optional.empty();
			case BOOL -> text.equals("true") || text.equals("false") ? Optional.empty()
					: Optional.of("Must be true or false");
			case DECIMAL -> validateDecimal(text);
		};
	}

	private Optional<String> validateInt(String text, int uploadCeilingMb) {
		int upper = key.equals("upload.max-file-size-mb") ? Math.min(max, uploadCeilingMb) : max;
		try {
			int number = Integer.parseInt(text);
			if (number < min || number > upper) {
				return Optional.of("Must be between " + min + " and " + upper);
			}
			return Optional.empty();
		}
		catch (NumberFormatException e) {
			return Optional.of("Must be a whole number");
		}
	}

	private Optional<String> validateDecimal(String text) {
		try {
			double number = Double.parseDouble(text);
			return number >= min && number <= max && Double.isFinite(number) ? Optional.empty()
					: Optional.of("Must be between " + min + " and " + max);
		}
		catch (NumberFormatException e) {
			return Optional.of("Must be a number");
		}
	}

	private static Optional<String> validateUrl(String text) {
		try {
			URI uri = URI.create(text);
			if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || text.length() > 500) {
				return Optional.of("Must be an https URL");
			}
			return Optional.empty();
		}
		catch (IllegalArgumentException e) {
			return Optional.of("Must be an https URL");
		}
	}
}
