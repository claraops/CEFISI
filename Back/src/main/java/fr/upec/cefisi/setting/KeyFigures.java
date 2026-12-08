package fr.upec.cefisi.setting;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;
import java.util.Optional;

/** The home page key figures are stored as a JSON array of {value, label, detail}. */
public final class KeyFigures {

	static final int MAX_ITEMS = 6;
	private static final JsonMapper MAPPER = JsonMapper.builder().build();

	private KeyFigures() {
	}

	public record Figure(String value, String label, String detail) {
	}

	static List<Figure> parse(String json) {
		try {
			return MAPPER.readValue(json, new TypeReference<List<Figure>>() {
			});
		}
		catch (RuntimeException e) {
			return List.of();
		}
	}

	static Optional<String> validate(String json) {
		try {
			List<Figure> figures = MAPPER.readValue(json, new TypeReference<List<Figure>>() {
			});
			if (figures.isEmpty() || figures.size() > MAX_ITEMS) {
				return Optional.of("Must contain between 1 and " + MAX_ITEMS + " figures");
			}
			for (Figure figure : figures) {
				if (blank(figure.value(), 30) || blank(figure.label(), 120) || figure.detail() == null
						|| figure.detail().length() > 120) {
					return Optional.of("Each figure needs a value (30 characters max), a label (120 max) and a detail");
				}
			}
			return Optional.empty();
		}
		catch (RuntimeException e) {
			return Optional.of("Must be a JSON array of {value, label, detail}");
		}
	}

	private static boolean blank(String text, int max) {
		return text == null || text.isBlank() || text.length() > max;
	}
}
