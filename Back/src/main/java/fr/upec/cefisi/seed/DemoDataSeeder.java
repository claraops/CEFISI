package fr.upec.cefisi.seed;

import java.io.InputStream;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import fr.upec.cefisi.audit.JournalRepository;
import fr.upec.cefisi.contact.ContactMessageRepository;
import fr.upec.cefisi.content.AppSettingsRepository;
import fr.upec.cefisi.content.SettingsService;
import fr.upec.cefisi.content.TeamMemberRepository;
import fr.upec.cefisi.formation.TrainingRepository;
import fr.upec.cefisi.formation.TrainingSessionRepository;
import fr.upec.cefisi.intranet.DocumentRepository;
import fr.upec.cefisi.intranet.MediaRepository;
import fr.upec.cefisi.user.AppUser;
import fr.upec.cefisi.user.UserRepository;
import fr.upec.cefisi.user.UserService;
import tools.jackson.databind.ObjectMapper;

/**
 * Alimente la base avec le jeu de démonstration partagé avec le front.
 * Le seed ne s'exécute que si aucun compte n'existe.
 */
@Component
public class DemoDataSeeder implements CommandLineRunner {

	private static final String DEFAULT_PASSWORD = "Cefisi2026!";

	private final UserRepository userRepository;

	private final TrainingRepository trainingRepository;

	private final TrainingSessionRepository sessionRepository;

	private final DocumentRepository documentRepository;

	private final ContactMessageRepository messageRepository;

	private final TeamMemberRepository teamRepository;

	private final MediaRepository mediaRepository;

	private final JournalRepository journalRepository;

	private final AppSettingsRepository settingsRepository;

	private final SettingsService settingsService;

	private final PasswordEncoder passwordEncoder;

	private final ObjectMapper mapper = new ObjectMapper();

	public DemoDataSeeder(UserRepository userRepository, TrainingRepository trainingRepository,
			TrainingSessionRepository sessionRepository, DocumentRepository documentRepository,
			ContactMessageRepository messageRepository, TeamMemberRepository teamRepository,
			MediaRepository mediaRepository, JournalRepository journalRepository,
			AppSettingsRepository settingsRepository, SettingsService settingsService,
			PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.trainingRepository = trainingRepository;
		this.sessionRepository = sessionRepository;
		this.documentRepository = documentRepository;
		this.messageRepository = messageRepository;
		this.teamRepository = teamRepository;
		this.mediaRepository = mediaRepository;
		this.journalRepository = journalRepository;
		this.settingsRepository = settingsRepository;
		this.settingsService = settingsService;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(String... args) {
		if (userRepository.count() == 0) {
			reset();
		}
	}

	@Transactional
	public DemoData reset() {
		journalRepository.deleteAllInBatch();
		mediaRepository.deleteAllInBatch();
		teamRepository.deleteAllInBatch();
		messageRepository.deleteAllInBatch();
		documentRepository.deleteAllInBatch();
		sessionRepository.deleteAllInBatch();
		trainingRepository.deleteAllInBatch();
		userRepository.deleteAllInBatch();
		settingsRepository.deleteAllInBatch();

		DemoData data = load();
		for (AppUser user : data.utilisateurs) {
			String password = user.getMotDePasse() == null || user.getMotDePasse().isBlank()
					? DEFAULT_PASSWORD : user.getMotDePasse();
			user.setPasswordHash(passwordEncoder.encode(password));
			user.setMotDePasse("");
			user.setUsername(user.getEmail().toLowerCase());
			user.setRoleId(UserService.roleId(user.getRole()));
			user.setActive("actif".equals(user.getStatut()));
			userRepository.save(user);
		}
		trainingRepository.saveAll(data.formations);
		sessionRepository.saveAll(data.sessions);
		documentRepository.saveAll(data.documents);
		messageRepository.saveAll(data.messages);
		teamRepository.saveAll(data.equipe);
		mediaRepository.saveAll(data.medias);
		journalRepository.saveAll(data.journal);
		settingsService.save(data.parametres == null ? fr.upec.cefisi.content.Parametres.defaults() : data.parametres);
		return data;
	}

	private DemoData load() {
		try (InputStream input = new ClassPathResource("seed/demo-data.json").getInputStream()) {
			return mapper.readValue(input, DemoData.class);
		}
		catch (Exception exception) {
			throw new IllegalStateException("Jeu de démonstration introuvable ou invalide", exception);
		}
	}
}
