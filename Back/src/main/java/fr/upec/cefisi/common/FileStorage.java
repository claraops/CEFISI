package fr.upec.cefisi.common;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Path;

/** Where uploaded files live. Callers only know the generated name, never a client-supplied path. */
public interface FileStorage {

	/** Saves the stream under a random name that keeps the given extension, and returns that name. */
	String store(InputStream content, String extension) throws IOException;

	/** Resolves a stored name to its file, refusing anything that is not a name this storage generated. */
	Path resolve(String storedName);

	void delete(String storedName) throws IOException;
}
