package fr.upec.cefisi.common;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Génération des identifiants publics et des horodatages stockés en texte ISO. */
public final class Ids {

	private Ids() {
	}

	public static String generate(String prefix) {
		return prefix + "-" + UUID.randomUUID().toString().substring(0, 8);
	}

	public static String now() {
		return LocalDateTime.now().withNano(0).toString();
	}

	public static String today() {
		return LocalDate.now().toString();
	}
}
