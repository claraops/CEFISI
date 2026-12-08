package fr.upec.cefisi.common;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FoundationTests {

	private final StringListConverter converter = new StringListConverter();

	@Test
	void listRoundTripsThroughJson() {
		List<String> list = List.of("a", "b \"quoted\"", "é");
		assertEquals(list, converter.convertToEntityAttribute(converter.convertToDatabaseColumn(list)));
	}

	@Test
	void missingOrBrokenJsonGivesAnEmptyList() {
		assertTrue(converter.convertToEntityAttribute(null).isEmpty());
		assertTrue(converter.convertToEntityAttribute(" ").isEmpty());
		assertTrue(converter.convertToEntityAttribute("not json").isEmpty());
		assertEquals("[]", converter.convertToDatabaseColumn(null));
	}

	@Test
	void storedFileGetsARandomNameAndCanBeDeleted(@TempDir Path dir) throws Exception {
		DiskFileStorage storage = new DiskFileStorage(dir.toString());

		String name = storage.store(new ByteArrayInputStream("data".getBytes()), "PDF");

		assertTrue(name.endsWith(".pdf"));
		assertEquals("data", Files.readString(storage.resolve(name)));
		storage.delete(name);
		assertFalse(Files.exists(storage.resolve(name)));
	}

	@Test
	void pathTraversalAndBadExtensionsAreRefused(@TempDir Path dir) throws Exception {
		DiskFileStorage storage = new DiskFileStorage(dir.toString());

		assertThrows(IllegalArgumentException.class, () -> storage.resolve("../secret.txt"));
		assertThrows(IllegalArgumentException.class, () -> storage.resolve("name.pdf"));
		assertThrows(IllegalArgumentException.class, () -> storage.store(new ByteArrayInputStream(new byte[0]), "../x"));
		assertThrows(IllegalArgumentException.class, () -> storage.store(new ByteArrayInputStream(new byte[0]), ""));
	}
}
