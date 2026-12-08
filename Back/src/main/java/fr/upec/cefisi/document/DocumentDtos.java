package fr.upec.cefisi.document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class DocumentDtos {

	private DocumentDtos() {
	}

	static final String CATEGORY = "PEDAGOGICAL|ADMINISTRATIVE|QUALITY|COMPANY|GUIDANCE";

	/** Metadata of an upload or an update: the file itself arrives as a multipart part. */
	public record DocumentForm(@NotBlank @Size(max = 150) String title, @Size(max = 2000) String description,
			@NotNull @Pattern(regexp = CATEGORY) String category, @NotNull Integer folderId,
			@NotNull List<@Pattern(regexp = "SUPER_ADMIN|ADMIN|TEACHER|STUDENT") String> visibility,
			boolean published) {
	}

	public record DocumentDto(Integer id, String title, String description, String category, String type,
			String fileName, long fileSize, Integer folderId, String folderName, Integer authorId, String authorName,
			List<String> visibility, boolean published, int downloadCount, LocalDateTime uploadedAt,
			LocalDateTime updatedAt) {

		static DocumentDto of(Document d, String authorName) {
			return new DocumentDto(d.getId(), d.getTitle(), d.getDescription(), d.getCategory(), d.getType(),
					d.getFileName(), d.getFileSize(), d.getFolder().getId(), d.getFolder().getName(), d.getAuthorId(), authorName,
					d.getVisibility(), d.isPublished(), d.getDownloadCount(), d.getUploadedAt(), d.getUpdatedAt());
		}
	}

	/** A subfolder (parentId) always belongs to the training of its parent. */
	public record FolderForm(@NotBlank @Size(max = 150) String name, @NotNull Integer trainingId, Integer parentId) {
	}

	public record FolderDto(Integer id, String name, Integer trainingId, String trainingTitle, Integer parentId) {
	}

	/** What a folder page shows: its path, subfolders and the documents the caller may see. */
	public record FolderContentDto(FolderDto folder, List<FolderDto> path, List<FolderDto> children,
			List<DocumentDto> documents, boolean canManage) {
	}

	public record MediaForm(@NotBlank @Size(max = 150) String name, @NotBlank @Size(max = 50) String category,
			Boolean publicAccess) {
	}

	public record MediaDto(Integer id, String name, String category, String type, long fileSize,
			LocalDateTime createdAt, boolean publicAccess) {

		static MediaDto of(Media m) {
			return new MediaDto(m.getId(), m.getName(), m.getCategory(), m.getType(), m.getFileSize(), m.getCreatedAt(), m.isPublicAccess());
		}
	}
}
