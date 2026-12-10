package fr.upec.cefisi.dashboard;

import fr.upec.cefisi.dashboard.DashboardDtos.DashboardDto;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {

	private final DashboardService dashboard;

	public DashboardController(DashboardService dashboard) {
		this.dashboard = dashboard;
	}

	@GetMapping("/api/admin/dashboard")
	@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
	public DashboardDto overview() {
		return dashboard.overview();
	}
}
