package fr.upec.cefisi.document;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;

/** Serves a media without login, only when an admin marked it public. Anything else is a 404. */
@RestController
public class PublicMediaController {

	private final MediaService media;

	public PublicMediaController(MediaService media) {
		this.media = media;
	}

	@GetMapping("/api/media/{id}")
	public ResponseEntity<?> file(@PathVariable Integer id) {
		DocumentService.Download d = media.publicFile(id);
		return ResponseEntity.ok().contentType(MediaType.parseMediaType(d.contentType()))
				.header(HttpHeaders.CONTENT_DISPOSITION,
						ContentDisposition.inline().filename(d.fileName(), StandardCharsets.UTF_8).build().toString())
				.header("X-Content-Type-Options", "nosniff").body(d.file());
	}
}
