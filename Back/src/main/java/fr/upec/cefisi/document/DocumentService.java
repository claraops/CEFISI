package fr.upec.cefisi.document;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.common.FileStorage;
import fr.upec.cefisi.document.DocumentDtos.DocumentDto;
import fr.upec.cefisi.document.DocumentDtos.DocumentForm;
import fr.upec.cefisi.setting.SettingService;
import fr.upec.cefisi.training.Folder;
import fr.upec.cefisi.training.FolderRepository;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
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
public class DocumentService {

	private final DocumentRepository documents;
	private final FolderRepository folders;
	private final DocumentAccessService access;
	private final FileStorage storage;
	private final SettingService settings;
	private final AuditService audit;
	private final Clock clock;
	private final fr.upec.cefisi.auth.AppUserRepository users;

	public DocumentService(fr.upec.cefisi.auth.AppUserRepository users, DocumentRepository documents, FolderRepository folders, DocumentAccessService access,
			FileStorage storage, SettingService settings, AuditService audit, Clock clock) {
		this.users = users;
		this.documents = documents;
		this.folders = folders;
		this.access = access;
		this.storage = storage;
		this.settings = settings;
		this.audit = audit;
		this.clock = clock;
	}

	/** A file ready to stream, with the headers it must be served with. */
	public record Download(Resource file, String contentType, String fileName) {
	}

	@Transactional(readOnly = true)
	public List<DocumentDto> list(Integer userId) {
		AppUser user = access.actor(userId);
		return dtos(documents.findAllByOrderByUploadedAtDescIdDesc().stream().filter(d -> access.canView(user, d)).toList());
	}

	/** DTOs with the author display name, resolved in one query. */
	public List<DocumentDto> dtos(List<Document> list) {
		var ids = list.stream().map(Document::getAuthorId).distinct().toList();
		var names = new java.util.HashMap<Integer, String>();
		users.findAllById(ids).forEach(u -> names.put(u.getId(), u.getFirstName() + " " + u.getLastName()));
		return list.stream().map(d -> DocumentDto.of(d, names.get(d.getAuthorId()))).toList();
	}

	@Transactional
	public DocumentDto upload(Integer userId, DocumentForm form, MultipartFile file) {
		AppUser user = access.actor(userId);
		Folder folder = writableFolder(user, form.folderId());
		String name = FileKind.cleanName(file.getOriginalFilename());
		String extension = FileKind.extension(name);
		long max = (long) Math.min(settings.getInt("upload.max-file-size-mb", 20), 25) * 1024 * 1024;
		try (InputStream in = file.getInputStream()) {
			FileKind.check(FileKind.DOCUMENTS, extension, in, file.getSize(), max);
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
		LocalDateTime now = LocalDateTime.now(clock);
		Document document = new Document(stored, extension, name, file.getSize(), user.getId(), now);
		document.apply(form.title().trim(), blank(form.description()), form.category(), form.visibility(),
				form.published(), folder, now);
		documents.save(document);
		audit.record("DOCUMENT_CREATED", "document", String.valueOf(document.getId()), document.getTitle());
		return dtos(List.of(document)).get(0);
	}

	@Transactional
	public DocumentDto update(Integer userId, Integer id, DocumentForm form) {
		AppUser user = access.actor(userId);
		Document document = access.manageable(user, find(id));
		document.apply(form.title().trim(), blank(form.description()), form.category(), form.visibility(),
				form.published(), writableFolder(user, form.folderId()), LocalDateTime.now(clock));
		audit.record("DOCUMENT_UPDATED", "document", String.valueOf(id), document.getTitle());
		return dtos(List.of(document)).get(0);
	}

	@Transactional
	public void delete(Integer userId, Integer id) {
		AppUser user = access.actor(userId);
		Document document = access.manageable(user, find(id));
		documents.delete(document);
		audit.record("DOCUMENT_DELETED", "document", String.valueOf(id), document.getTitle());
		try {
			storage.delete(document.getStoredName());
		}
		catch (IOException e) {
			// the row is gone; an orphan file is harmless and not worth failing the request
		}
	}

	/** The counter is incremented here: the client never sends a count. */
	@Transactional
	public Download download(Integer userId, Integer id) {
		AppUser user = access.actor(userId);
		Document document = access.viewable(user, find(id));
		document.countDownload();
		audit.record("DOCUMENT_DOWNLOADED", "document", String.valueOf(id), document.getTitle());
		return new Download(new FileSystemResource(storage.resolve(document.getStoredName())),
				FileKind.DOCUMENTS.get(document.getType()).contentType(), document.getFileName());
	}

	private Document find(Integer id) {
		return documents.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));
	}

	/** A teacher deposits only into folders they created; an admin anywhere. */
	private Folder writableFolder(AppUser user, Integer id) {
		Folder folder = folders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown folder"));
		String role = user.getRole().getLabel();
		boolean admin = role.equals("ADMIN") || role.equals("SUPER_ADMIN");
		if (!admin && !folder.getCreatorId().equals(user.getId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only add documents to your own folders");
		}
		return folder;
	}

	private static String blank(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}
}
