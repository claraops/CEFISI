package fr.upec.cefisi.common;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.databind.ObjectMapper;

/** Stocke les blocs pédagogiques d'une formation en JSON. */
@Converter
public class FormationBlockListConverter implements AttributeConverter<List<FormationBlock>, String> {

	private static final ObjectMapper MAPPER = new ObjectMapper();

	@Override
	public String convertToDatabaseColumn(List<FormationBlock> attribute) {
		if (attribute == null) {
			return "[]";
		}
		try {
			return MAPPER.writeValueAsString(attribute);
		}
		catch (Exception exception) {
			throw new IllegalArgumentException("Blocs impossibles à sérialiser", exception);
		}
	}

	@Override
	public List<FormationBlock> convertToEntityAttribute(String dbData) {
		if (dbData == null || dbData.isBlank()) {
			return new ArrayList<>();
		}
		try {
			return new ArrayList<>(Arrays.asList(MAPPER.readValue(dbData, FormationBlock[].class)));
		}
		catch (Exception exception) {
			throw new IllegalArgumentException("Blocs impossibles à lire", exception);
		}
	}
}
