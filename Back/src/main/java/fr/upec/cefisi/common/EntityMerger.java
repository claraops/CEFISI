package fr.upec.cefisi.common;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Set;

/**
 * Recopie les champs d'un objet reçu du front vers l'entité persistée.
 * Les champs techniques (id interne, hash de mot de passe…) sont exclus.
 */
public final class EntityMerger {

	private EntityMerger() {
	}

	public static void copy(Object source, Object target, String... ignoredFields) {
		if (source == null || target == null) {
			return;
		}
		Set<String> ignored = Set.of(ignoredFields);
		for (Field field : source.getClass().getDeclaredFields()) {
			if (Modifier.isStatic(field.getModifiers()) || ignored.contains(field.getName())) {
				continue;
			}
			try {
				field.setAccessible(true);
				field.set(target, field.get(source));
			}
			catch (ReflectiveOperationException exception) {
				throw new IllegalStateException("Copie impossible du champ " + field.getName(), exception);
			}
		}
	}
}
