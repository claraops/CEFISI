package fr.upec.cefisi.common;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;

/** Stores a list of strings as a JSON array in a TEXT column (objectives, expertise, ...). */
@Converter
public class StringListConverter implements AttributeConverter<List<String>, String> {

	private static final JsonMapper MAPPER = JsonMapper.builder().build();

	@Override
	public String convertToDatabaseColumn(List<String> list) {
		return MAPPER.writeValueAsString(list == null ? List.of() : list);
	}

	/** A missing or unreadable value gives an empty list, never an exception on read. */
	@Override
	public List<String> convertToEntityAttribute(String json) {
		if (json == null || json.isBlank()) {
			return List.of();
		}
		try {
			return MAPPER.readValue(json, new TypeReference<List<String>>() {
			});
		}
		catch (RuntimeException e) {
			return List.of();
		}
	}
}
