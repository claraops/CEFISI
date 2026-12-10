package fr.upec.cefisi.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

@Component
public class DiskFileStorage implements FileStorage {

	private static final Pattern STORED_NAME = Pattern.compile("[0-9a-f-]{36}\\.[a-z0-9]{1,5}");
	private static final Pattern EXTENSION = Pattern.compile("[a-z0-9]{1,5}");

	private final Path root;

	public DiskFileStorage(@Value("${app.storage.path:./storage}") String root) throws IOException {
		this.root = Path.of(root).toAbsolutePath().normalize();
		Files.createDirectories(this.root);
	}

	@Override
	public String store(InputStream content, String extension) throws IOException {
		String clean = extension == null ? "" : extension.toLowerCase(Locale.ROOT);
		if (!EXTENSION.matcher(clean).matches()) {
			throw new IllegalArgumentException("Invalid file extension");
		}
		String name = UUID.randomUUID() + "." + clean;
		Files.copy(content, root.resolve(name), StandardCopyOption.REPLACE_EXISTING);
		return name;
	}

	@Override
	public Path resolve(String storedName) {
		if (storedName == null || !STORED_NAME.matcher(storedName).matches()) {
			throw new IllegalArgumentException("Invalid stored file name");
		}
		return root.resolve(storedName);
	}

	@Override
	public void delete(String storedName) throws IOException {
		Files.deleteIfExists(resolve(storedName));
	}
}
