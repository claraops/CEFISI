package fr.upec.cefisi.training;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;

/** Curriculum blocks stored as a JSON array in a TEXT column; unreadable data gives an empty list. */
@Converter
public class FormationBlockListConverter implements AttributeConverter<List<FormationBlock>, String> {

	private static final JsonMapper MAPPER = JsonMapper.builder().build();

	@Override
	public String convertToDatabaseColumn(List<FormationBlock> blocks) {
		return MAPPER.writeValueAsString(blocks == null ? List.of() : blocks);
	}

	@Override
	public List<FormationBlock> convertToEntityAttribute(String json) {
		if (json == null || json.isBlank()) {
			return List.of();
		}
		try {
			return MAPPER.readValue(json, new TypeReference<List<FormationBlock>>() {
			});
		}
		catch (RuntimeException e) {
			return List.of();
		}
	}
}
