package fr.upec.cefisi.user;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import fr.upec.cefisi.common.EntityMerger;
import fr.upec.cefisi.common.Ids;
import fr.upec.cefisi.common.NotFoundException;

@Service
public class UserService {

	private static final String DEFAULT_PASSWORD = "Cefisi2026!";

	private final UserRepository repository;

	private final PasswordEncoder passwordEncoder;

	public UserService(UserRepository repository, PasswordEncoder passwordEncoder) {
		this.repository = repository;
		this.passwordEncoder = passwordEncoder;
	}

	public List<AppUser> list() {
		return repository.findAllByOrderByIdAsc();
	}

	public AppUser find(String externalId) {
		return repository.findByExternalId(externalId)
			.orElseThrow(() -> new NotFoundException("Compte introuvable : " + externalId));
	}

	public AppUser create(AppUser payload) {
		AppUser entity = new AppUser();
		EntityMerger.copy(payload, entity, "id", "passwordHash", "roleId", "username", "active");
		if (isBlank(entity.getExternalId())) {
			entity.setExternalId(Ids.generate("user"));
		}
		String email = normalizeEmail(entity.getEmail());
		if (repository.existsByEmailIgnoreCase(email)) {
			throw new IllegalArgumentException("Un compte utilise déjà cette adresse e-mail.");
		}
		entity.setEmail(email);
		entity.setUsername(email);
		String password = isBlank(payload.getMotDePasse()) ? DEFAULT_PASSWORD : payload.getMotDePasse();
		entity.setPasswordHash(passwordEncoder.encode(password));
		entity.setMotDePasse("");
		entity.setRoleId(roleId(entity.getRole()));
		if (isBlank(entity.getStatut())) {
			entity.setStatut("actif");
		}
		entity.setActive("actif".equals(entity.getStatut()));
		if (isBlank(entity.getCreeLe())) {
			entity.setCreeLe(Ids.now());
		}
		return repository.save(entity);
	}

	public AppUser update(String externalId, AppUser payload) {
		AppUser entity = find(externalId);
		EntityMerger.copy(payload, entity, "id", "externalId", "passwordHash", "motDePasse", "username",
				"active", "roleId");
		String email = normalizeEmail(entity.getEmail());
		repository.findByEmailIgnoreCase(email).filter((other) -> !other.getExternalId().equals(externalId))
			.ifPresent((other) -> {
				throw new IllegalArgumentException("Un compte utilise déjà cette adresse e-mail.");
			});
		entity.setEmail(email);
		entity.setUsername(email);
		entity.setRoleId(roleId(entity.getRole()));
		entity.setActive("actif".equals(entity.getStatut()));
		if (!isBlank(payload.getMotDePasse())) {
			entity.setPasswordHash(passwordEncoder.encode(payload.getMotDePasse()));
		}
		entity.setMotDePasse("");
		return repository.save(entity);
	}

	public void delete(String externalId) {
		AppUser entity = find(externalId);
		repository.delete(entity);
	}

	public AppUser findByEmail(String email) {
		return repository.findByEmailIgnoreCase(normalizeEmail(email))
			.orElseThrow(() -> new NotFoundException("Compte introuvable."));
	}

	public void touchLogin(String email) {
		repository.findByEmailIgnoreCase(normalizeEmail(email)).ifPresent((entity) -> {
			entity.setDerniereConnexion(Ids.now());
			repository.save(entity);
		});
	}

	private static String normalizeEmail(String value) {
		return value == null ? "" : value.trim().toLowerCase();
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}

	/** Correspondance entre le code du front et la table de rôles de la base. */
	public static int roleId(String role) {
		if (role == null) {
			return 4;
		}
		return switch (role) {
			case "super_admin" -> 1;
			case "admin" -> 2;
			case "enseignant" -> 3;
			case "etudiant" -> 4;
			default -> 4;
		};
	}
}
