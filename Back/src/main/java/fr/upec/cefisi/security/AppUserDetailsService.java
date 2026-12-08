package fr.upec.cefisi.security;

import java.util.Locale;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import fr.upec.cefisi.user.AppUser;
import fr.upec.cefisi.user.UserRepository;

@Service
public class AppUserDetailsService implements UserDetailsService {

	private final UserRepository repository;

	public AppUserDetailsService(UserRepository repository) {
		this.repository = repository;
	}

	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
		AppUser user = repository.findByEmailIgnoreCase(username)
			.orElseThrow(() -> new UsernameNotFoundException("Identifiants incorrects."));
		String role = user.getRole() == null ? "etudiant" : user.getRole();
		return User.withUsername(user.getEmail())
			.password(user.getPasswordHash())
			.authorities("ROLE_" + role.toUpperCase(Locale.ROOT))
			.disabled(!"actif".equals(user.getStatut()))
			.accountLocked("bloque".equals(user.getStatut()))
			.build();
	}
}
