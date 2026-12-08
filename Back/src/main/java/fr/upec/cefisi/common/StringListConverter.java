package fr.upec.cefisi.common;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.databind.ObjectMapper;

/** Stocke une liste de chaînes en JSON dans une colonne texte. */
@Converter
public class StringListConverter implements AttributeConverter<List<String>, String> {

	private static final ObjectMapper MAPPER = new ObjectMapper();

	@Override
	public String convertToDatabaseColumn(List<String> attribute) {
		if (attribute == null) {
			return "[]";
		}
		try {
			return MAPPER.writeValueAsString(attribute);
		}
		catch (Exception exception) {
			throw new IllegalArgumentException("Liste impossible à sérialiser", exception);
		}
	}

	@Override
	public List<String> convertToEntityAttribute(String dbData) {
		if (dbData == null || dbData.isBlank()) {
			return new ArrayList<>();
		}
		try {
			return new ArrayList<>(Arrays.asList(MAPPER.readValue(dbData, String[].class)));
		}
		catch (Exception exception) {
			throw new IllegalArgumentException("Liste impossible à lire", exception);
		}
	}
}
