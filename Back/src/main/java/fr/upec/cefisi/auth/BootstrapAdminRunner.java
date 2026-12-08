package fr.upec.cefisi.auth;

import fr.upec.cefisi.role.Role;
import fr.upec.cefisi.role.RoleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates the first super admin from environment variables when there is no account yet, so no password is ever
 * stored in the repository. Does nothing when the variables are empty or an account exists.
 */
@Component
public class BootstrapAdminRunner implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(BootstrapAdminRunner.class);

	private final AppUserRepository users;
	private final RoleRepository roles;
	private final PasswordEncoder encoder;
	private final String username;
	private final String email;
	private final String password;

	public BootstrapAdminRunner(AppUserRepository users, RoleRepository roles, PasswordEncoder encoder,
			@Value("${app.bootstrap.admin-username:}") String username,
			@Value("${app.bootstrap.admin-email:}") String email,
			@Value("${app.bootstrap.admin-password:}") String password) {
		this.users = users;
		this.roles = roles;
		this.encoder = encoder;
		this.username = username;
		this.email = email;
		this.password = password;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (username.isBlank() || email.isBlank() || password.isBlank() || users.count() > 0) {
			return;
		}
		Role superAdmin = roles.findByLabel(Role.SUPER_ADMIN).orElse(null);
		if (superAdmin == null) {
			log.warn("Bootstrap admin skipped: role SUPER_ADMIN not found");
			return;
		}
		users.save(new AppUser(username, "Super", "Admin", email, encoder.encode(password), superAdmin));
		log.info("Bootstrap super admin '{}' created", username);
	}
}
