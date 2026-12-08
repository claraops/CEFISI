package fr.upec.cefisi.document;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.Locale;
import java.util.Map;

/** Whitelist of accepted uploads: extension, content type served back, and the magic bytes the content must start with. */
final class FileKind {

	record Kind(String contentType, byte[] magic) {
	}

	private static final byte[] ZIP = { 'P', 'K', 3, 4 };
	private static final byte[] JPEG = { (byte) 0xFF, (byte) 0xD8, (byte) 0xFF };

	static final Map<String, Kind> DOCUMENTS = Map.of(
			"pdf", new Kind("application/pdf", new byte[] { '%', 'P', 'D', 'F' }),
			"docx", new Kind("application/vnd.openxmlformats-officedocument.wordprocessingml.document", ZIP),
			"xlsx", new Kind("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ZIP),
			"pptx", new Kind("application/vnd.openxmlformats-officedocument.presentationml.presentation", ZIP));

	/** No SVG: it can carry scripts. */
	static final Map<String, Kind> IMAGES = Map.of(
			"png", new Kind("image/png", new byte[] { (byte) 0x89, 'P', 'N', 'G' }),
			"jpg", new Kind("image/jpeg", JPEG),
			"jpeg", new Kind("image/jpeg", JPEG),
			"webp", new Kind("image/webp", new byte[] { 'R', 'I', 'F', 'F' }));

	/** Media library: images plus PDF brochures. */
	static final Map<String, Kind> MEDIA = new java.util.HashMap<>(IMAGES);

	static {
		MEDIA.put("pdf", DOCUMENTS.get("pdf"));
	}

	private FileKind() {
	}

	static String extension(String name) {
		int dot = name.lastIndexOf('.');
		return dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
	}

	/** Display name only: no path, no control characters, bounded length. Never used to build a storage path. */
	static String cleanName(String originalName) {
		String name = originalName == null ? "file" : originalName.replace('\\', '/');
		name = name.substring(name.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}<>\"]", "").trim();
		if (name.isEmpty()) {
			name = "file";
		}
		return name.length() > 200 ? name.substring(name.length() - 200) : name;
	}

	static void check(Map<String, Kind> allowed, String extension, InputStream content, long size, long maxBytes) {
		Kind kind = allowed.get(extension);
		if (kind == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File type not allowed");
		}
		if (size <= 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The file is empty");
		}
		if (size > maxBytes) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The file is too large");
		}
		try {
			if (!Arrays.equals(content.readNBytes(kind.magic().length), kind.magic())) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The file content does not match its type");
			}
		}
		catch (IOException e) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The file cannot be read");
		}
	}
}
