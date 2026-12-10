package fr.upec.cefisi.document;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.common.FileStorage;
import fr.upec.cefisi.document.DocumentDtos.MediaDto;
import fr.upec.cefisi.document.DocumentDtos.MediaForm;
import fr.upec.cefisi.document.DocumentService.Download;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MediaService {

	private static final long MAX_BYTES = 5L * 1024 * 1024;

	private final MediaRepository media;
	private final FileStorage storage;
	private final AuditService audit;
	private final Clock clock;
	private final MediaLinks links;

	public MediaService(MediaRepository media, FileStorage storage, AuditService audit, Clock clock, MediaLinks links) {
		this.links = links;
		this.media = media;
		this.storage = storage;
		this.audit = audit;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public List<MediaDto> list() {
		return media.findAllByOrderByCreatedAtDescIdDesc().stream().map(MediaDto::of).toList();
	}

	@Transactional
	public MediaDto upload(Integer userId, MediaForm form, MultipartFile file) {
		String extension = FileKind.extension(FileKind.cleanName(file.getOriginalFilename()));
		try (InputStream in = file.getInputStream()) {
			FileKind.check(FileKind.MEDIA, extension, in, file.getSize(), MAX_BYTES);
		}
		catch (IOException e) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The file cannot be read");
		}
		String stored;
		try (InputStream in = file.getInputStream()) {
			stored = storage.store(in, extension);
		}
		catch (IOException e) {
			throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "The file could not be stored");
		}
		Media saved = media.save(new Media(form.name().trim(), stored, extension, form.category().trim(),
				file.getSize(), userId, LocalDateTime.now(clock)));
		saved.update(saved.getName(), saved.getCategory(), Boolean.TRUE.equals(form.publicAccess()));
		audit.record("MEDIA_CREATED", "media", String.valueOf(saved.getId()), saved.getName());
		return MediaDto.of(saved);
	}

	@Transactional
	public MediaDto update(Integer id, MediaForm form) {
		Media m = find(id);
		if (!Boolean.TRUE.equals(form.publicAccess()) && m.isPublicAccess() && links.isUsed(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This media is used by a team member or a training, it must stay public");
		}
		m.update(form.name().trim(), form.category().trim(), Boolean.TRUE.equals(form.publicAccess()));
		audit.record("MEDIA_UPDATED", "media", String.valueOf(id), m.getName());
		return MediaDto.of(m);
	}

	@Transactional
	public void delete(Integer id) {
		Media m = find(id);
		if (links.isUsed(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This media is used by a team member or a training");
		}
		media.delete(m);
		audit.record("MEDIA_DELETED", "media", String.valueOf(id), m.getName());
		try {
			storage.delete(m.getStoredName());
		}
		catch (IOException e) {
			// orphan file only
		}
	}

	@Transactional(readOnly = true)
	public Download file(Integer id) {
		Media m = find(id);
		return new Download(new FileSystemResource(storage.resolve(m.getStoredName())),
				FileKind.MEDIA.get(m.getType()).contentType(), m.getName() + "." + m.getType());
	}

	@Transactional(readOnly = true)
	public Download publicFile(Integer id) {
		Media m = find(id);
		if (!m.isPublicAccess()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Media not found");
		}
		return file(id);
	}

	private Media find(Integer id) {
		return media.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Media not found"));
	}
}
