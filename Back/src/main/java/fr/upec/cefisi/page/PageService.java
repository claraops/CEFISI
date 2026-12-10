package fr.upec.cefisi.page;

import fr.upec.cefisi.audit.AuditService;
import fr.upec.cefisi.page.PageDtos.PageCreateForm;
import fr.upec.cefisi.page.PageDtos.PageDto;
import fr.upec.cefisi.page.PageDtos.PageLinkDto;
import fr.upec.cefisi.page.PageDtos.PageUpdateForm;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/** Public pages. Content is plain text (rendered by the front, never as HTML): markup is stripped on write. */
@Service
public class PageService {

	/** Legal pages linked from the footer: they can be edited or unpublished, never deleted. */
	static final Set<String> SYSTEM_SLUGS = Set.of("legal-notice", "privacy-policy");

	private static final JsonMapper MAPPER = JsonMapper.builder().build();

	private final PageRepository pages;
	private final AuditService audit;
	private final Clock clock;

	public PageService(PageRepository pages, AuditService audit, Clock clock) {
		this.pages = pages;
		this.audit = audit;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public PageDto publicPage(String slug) {
		return pages.findBySlugAndPublishedTrue(slug).map(PageDto::of)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Page not found"));
	}

	@Transactional(readOnly = true)
	public List<PageLinkDto> publicLinks() {
		return pages.findByPublishedTrueOrderByTitleAsc().stream().map(p -> new PageLinkDto(p.getSlug(), p.getTitle())).toList();
	}

	@Transactional(readOnly = true)
	public List<PageDto> listAdmin() {
		return pages.findAllByOrderByTitleAsc().stream().map(PageDto::of).toList();
	}

	@Transactional
	public PageDto create(Integer userId, PageCreateForm form) {
		if (pages.existsBySlug(form.slug())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "A page already uses this slug");
		}
		Page page = pages.save(new Page(form.slug(), form.title().trim(), clean(form.content()), Boolean.TRUE.equals(form.published()),
				userId, LocalDateTime.now(clock)));
		audit.record("PAGE_CREATED", "page", String.valueOf(page.getId()), page.getSlug(), null, snapshot(page));
		return PageDto.of(page);
	}

	@Transactional
	public PageDto update(Integer id, PageUpdateForm form) {
		Page page = find(id);
		String before = snapshot(page);
		boolean wasPublished = page.isPublished();
		page.update(form.title().trim(), clean(form.content()), Boolean.TRUE.equals(form.published()), LocalDateTime.now(clock));
		String action = wasPublished == page.isPublished() ? "PAGE_UPDATED" : page.isPublished() ? "PAGE_PUBLISHED" : "PAGE_UNPUBLISHED";
		audit.record(action, "page", String.valueOf(id), page.getSlug(), before, snapshot(page));
		return PageDto.of(page);
	}

	@Transactional
	public void delete(Integer id) {
		Page page = find(id);
		if (SYSTEM_SLUGS.contains(page.getSlug())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "A legal page cannot be deleted, unpublish it instead");
		}
		String before = snapshot(page);
		pages.delete(page);
		audit.record("PAGE_DELETED", "page", String.valueOf(id), page.getSlug(), before, null);
	}

	private Page find(Integer id) {
		return pages.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Page not found"));
	}

	private static String clean(String content) {
		return content == null ? null : content.replaceAll("<[^>]*>", "").strip();
	}

	private static String snapshot(Page p) {
		return MAPPER.writeValueAsString(PageDto.of(p));
	}
}
