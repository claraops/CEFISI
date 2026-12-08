package fr.upec.cefisi.bootstrap;

import java.util.List;

import org.springframework.stereotype.Service;

import fr.upec.cefisi.audit.JournalService;
import fr.upec.cefisi.contact.ContactMessageService;
import fr.upec.cefisi.content.SettingsService;
import fr.upec.cefisi.content.TeamMemberService;
import fr.upec.cefisi.formation.TrainingService;
import fr.upec.cefisi.formation.TrainingSessionService;
import fr.upec.cefisi.intranet.DocumentService;
import fr.upec.cefisi.intranet.MediaService;
import fr.upec.cefisi.user.UserService;

@Service
public class BootstrapService {

	private static final int VERSION = 2;

	private final UserService userService;

	private final TrainingService trainingService;

	private final TrainingSessionService sessionService;

	private final DocumentService documentService;

	private final ContactMessageService messageService;

	private final TeamMemberService teamService;

	private final MediaService mediaService;

	private final SettingsService settingsService;

	private final JournalService journalService;

	public BootstrapService(UserService userService, TrainingService trainingService,
			TrainingSessionService sessionService, DocumentService documentService,
			ContactMessageService messageService, TeamMemberService teamService, MediaService mediaService,
			SettingsService settingsService, JournalService journalService) {
		this.userService = userService;
		this.trainingService = trainingService;
		this.sessionService = sessionService;
		this.documentService = documentService;
		this.messageService = messageService;
		this.teamService = teamService;
		this.mediaService = mediaService;
		this.settingsService = settingsService;
		this.journalService = journalService;
	}

	public BootstrapResponse full() {
		return new BootstrapResponse(VERSION, userService.list(), trainingService.list(), sessionService.list(),
				documentService.list(), messageService.list(), teamService.list(), mediaService.list(),
				settingsService.get(), journalService.list());
	}

	public BootstrapResponse published() {
		return new BootstrapResponse(VERSION, List.of(), trainingService.listPublished(), sessionService.listPublished(),
				List.of(), List.of(), teamService.listPublished(), List.of(), settingsService.get(), List.of());
	}
}
