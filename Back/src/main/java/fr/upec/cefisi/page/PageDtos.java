package fr.upec.cefisi.page;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class PageDtos {

	private PageDtos() {
	}

	public record PageCreateForm(@NotBlank @Size(max = 150) @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$", message = "must be lowercase letters, digits and dashes") String slug,
			@NotBlank @Size(max = 150) String title, @Size(max = 20000) String content, Boolean published) {
	}

	/** The slug is the public address of the page: it never changes after creation. */
	public record PageUpdateForm(@NotBlank @Size(max = 150) String title, @Size(max = 20000) String content,
			Boolean published) {
	}

	public record PageDto(Integer id, String slug, String title, String content, boolean published,
			LocalDateTime updatedAt, boolean system) {

		static PageDto of(Page p) {
			return new PageDto(p.getId(), p.getSlug(), p.getTitle(), p.getContent(), p.isPublished(), p.getUpdatedAt(),
					PageService.SYSTEM_SLUGS.contains(p.getSlug()));
		}
	}

	/** Site map entry: no content. */
	public record PageLinkDto(String slug, String title) {
	}
}
