package fr.upec.cefisi.document;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.auth.AppUser;
import fr.upec.cefisi.document.DocumentDtos.FolderContentDto;
import fr.upec.cefisi.document.DocumentDtos.FolderDto;
import fr.upec.cefisi.document.DocumentDtos.FolderForm;
import fr.upec.cefisi.training.Folder;
import fr.upec.cefisi.training.FolderRepository;
import fr.upec.cefisi.training.TrainingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Folders of the intranet. Student: folders of the trainings they are actively enrolled in. Teacher: the trainings
 * they work on (those where they created a folder). Admin: everything. A folder the caller may not open is a 403,
 * an unknown one a 404.
 */
@Service
public class FolderService {

	private final FolderRepository folders;
	private final TrainingRepository trainings;
	private final DocumentRepository documents;
	private final DocumentService documentService;
	private final DocumentAccessService access;
	private final AuditService audit;
	private final Clock clock;

	public FolderService(FolderRepository folders, TrainingRepository trainings, DocumentRepository documents,
			DocumentService documentService, DocumentAccessService access, AuditService audit, Clock clock) {
		this.folders = folders;
		this.trainings = trainings;
		this.documents = documents;
		this.documentService = documentService;
		this.access = access;
		this.audit = audit;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public List<FolderDto> list(Integer userId) {
		AppUser user = access.actor(userId);
		return folders.findAllByOrderByNameAsc().stream().filter(f -> canOpen(user, f)).map(FolderService::dto).toList();
	}

	@Transactional(readOnly = true)
	public FolderContentDto content(Integer userId, Integer folderId) {
		AppUser user = access.actor(userId);
		Folder folder = folders.findById(folderId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Folder not found"));
		if (!canOpen(user, folder)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have access to this folder");
		}
		List<FolderDto> path = new ArrayList<>();
		Folder cursor = folder;
		while (cursor != null) {
			path.add(dto(cursor));
			cursor = cursor.getParentId() == null ? null : folders.findById(cursor.getParentId()).orElse(null);
		}
		Collections.reverse(path);
		List<Document> visible = documents.findAllByOrderByUploadedAtDescIdDesc().stream()
				.filter(d -> d.getFolder().getId().equals(folderId) && access.canView(user, d)).toList();
		return new FolderContentDto(dto(folder), path,
				folders.findByParentIdOrderByNameAsc(folderId).stream().map(FolderService::dto).toList(),
				documentService.dtos(visible), canManage(user, folder));
	}

	@Transactional
	public FolderDto create(Integer userId, FolderForm form) {
		AppUser user = access.actor(userId);
		var training = trainings.findById(form.trainingId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown training"));
		if (form.parentId() != null) {
			Folder parent = folders.findById(form.parentId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown parent folder"));
			if (!parent.getTraining().getId().equals(training.getId())) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A subfolder belongs to the training of its parent");
			}
			if (!canManage(user, parent)) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only create subfolders in your own folders");
			}
		}
		Folder folder = folders.save(new Folder(form.name().trim(), training, user.getId(), form.parentId(), LocalDateTime.now(clock)));
		audit.record("FOLDER_CREATED", "folder", String.valueOf(folder.getId()), folder.getName());
		return dto(folder);
	}

	private boolean isAdmin(AppUser user) {
		String role = user.getRole().getLabel();
		return role.equals("ADMIN") || role.equals("SUPER_ADMIN");
	}

	private boolean canManage(AppUser user, Folder folder) {
		return isAdmin(user) || ("TEACHER".equals(user.getRole().getLabel()) && folder.getCreatorId().equals(user.getId()));
	}

	private boolean canOpen(AppUser user, Folder folder) {
		if (isAdmin(user)) {
			return true;
		}
		Integer trainingId = folder.getTraining().getId();
		if ("TEACHER".equals(user.getRole().getLabel())) {
			return folders.findByCreatorIdOrderByNameAsc(user.getId()).stream().anyMatch(f -> f.getTraining().getId().equals(trainingId));
		}
		return access.enrolledInTraining(user.getId(), trainingId);
	}

	private static FolderDto dto(Folder f) {
		return new FolderDto(f.getId(), f.getName(), f.getTraining().getId(), f.getTraining().getTitle(), f.getParentId());
	}
}
