package fr.upec.cefisi.document;

import fr.upec.cefisi.document.DocumentDtos.FolderContentDto;
import fr.upec.cefisi.document.DocumentDtos.FolderDto;
import fr.upec.cefisi.document.DocumentDtos.FolderForm;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class FolderController {

	private final FolderService folders;

	public FolderController(FolderService folders) {
		this.folders = folders;
	}

	@GetMapping("/api/folders")
	@PreAuthorize("isAuthenticated()")
	public List<FolderDto> list(Authentication auth) {
		return folders.list(Integer.valueOf(auth.getName()));
	}

	@GetMapping("/api/folders/{id}")
	@PreAuthorize("isAuthenticated()")
	public FolderContentDto content(@PathVariable Integer id, Authentication auth) {
		return folders.content(Integer.valueOf(auth.getName()), id);
	}

	@PostMapping("/api/folders")
	@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN', 'SUPER_ADMIN')")
	@ResponseStatus(HttpStatus.CREATED)
	public FolderDto create(@Valid @RequestBody FolderForm form, Authentication auth) {
		return folders.create(Integer.valueOf(auth.getName()), form);
	}
}
