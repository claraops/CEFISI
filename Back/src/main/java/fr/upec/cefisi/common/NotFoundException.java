package fr.upec.cefisi.common;

/** Ressource demandée absente de la base. */
public class NotFoundException extends RuntimeException {

	public NotFoundException(String message) {
		super(message);
	}
}
