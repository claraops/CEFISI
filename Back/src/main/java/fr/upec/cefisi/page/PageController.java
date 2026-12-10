package fr.upec.cefisi.page;

import fr.upec.cefisi.page.PageDtos.PageDto;
import fr.upec.cefisi.page.PageDtos.PageLinkDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Public routes (declared in SecurityConfig): published pages only, an unpublished one is a 404. */
@RestController
public class PageController {

	private final PageService service;

	public PageController(PageService service) {
		this.service = service;
	}

	@GetMapping("/api/pages")
	public List<PageLinkDto> links() {
		return service.publicLinks();
	}

	@GetMapping("/api/pages/{slug}")
	public PageDto get(@PathVariable String slug) {
		return service.publicPage(slug);
	}
}
