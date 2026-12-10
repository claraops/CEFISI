package fr.upec.cefisi.document;

import fr.upec.cefisi.document.DocumentDtos.DocumentDto;
import fr.upec.cefisi.document.DocumentDtos.DocumentForm;
import fr.upec.cefisi.document.DocumentService.Download;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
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

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
public class DocumentController {

	private static final String STAFF = "hasAnyRole('TEACHER', 'ADMIN', 'SUPER_ADMIN')";

	private final DocumentService documents;

	public DocumentController(DocumentService documents) {
		this.documents = documents;
	}

	@GetMapping("/api/documents")
	@PreAuthorize("isAuthenticated()")
	public List<DocumentDto> list(Authentication auth) {
		return documents.list(id(auth));
	}

	@PostMapping(path = "/api/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@PreAuthorize(STAFF)
	@ResponseStatus(HttpStatus.CREATED)
	public DocumentDto upload(@Valid @RequestPart("data") DocumentForm form, @RequestPart("file") MultipartFile file,
			Authentication auth) {
		return documents.upload(id(auth), form, file);
	}

	@PutMapping("/api/documents/{id}")
	@PreAuthorize(STAFF)
	public DocumentDto update(@PathVariable Integer id, @Valid @RequestBody DocumentForm form, Authentication auth) {
		return documents.update(id(auth), id, form);
	}

	@DeleteMapping("/api/documents/{id}")
	@PreAuthorize(STAFF)
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Integer id, Authentication auth) {
		documents.delete(id(auth), id);
	}

	@GetMapping("/api/documents/{id}/download")
	@PreAuthorize("isAuthenticated()")
	public ResponseEntity<?> download(@PathVariable Integer id, Authentication auth) {
		return attachment(documents.download(id(auth), id));
	}

	static ResponseEntity<?> attachment(Download d) {
		return ResponseEntity.ok().contentType(MediaType.parseMediaType(d.contentType()))
				.header(HttpHeaders.CONTENT_DISPOSITION,
						ContentDisposition.attachment().filename(d.fileName(), StandardCharsets.UTF_8).build().toString())
				.header("X-Content-Type-Options", "nosniff").body(d.file());
	}

	private static Integer id(Authentication auth) {
		return Integer.valueOf(auth.getName());
	}
}
