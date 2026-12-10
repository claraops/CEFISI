package fr.upec.cefisi.document;

import fr.upec.cefisi.document.DocumentDtos.MediaDto;
import fr.upec.cefisi.document.DocumentDtos.MediaForm;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminMediaController {

	private final MediaService media;

	public AdminMediaController(MediaService media) {
		this.media = media;
	}

	@GetMapping("/api/admin/media")
	public List<MediaDto> list() {
		return media.list();
	}

	@PostMapping(path = "/api/admin/media", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public MediaDto upload(@Valid @RequestPart("data") MediaForm form, @RequestPart("file") MultipartFile file,
			Authentication auth) {
		return media.upload(Integer.valueOf(auth.getName()), form, file);
	}

	@PutMapping("/api/admin/media/{id}")
	public MediaDto update(@PathVariable Integer id, @Valid @RequestBody MediaForm form) {
		return media.update(id, form);
	}

	@DeleteMapping("/api/admin/media/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Integer id) {
		media.delete(id);
	}

	@GetMapping("/api/admin/media/{id}/file")
	public ResponseEntity<?> file(@PathVariable Integer id) {
		return DocumentController.attachment(media.file(id));
	}
}
