package fr.upec.cefisi.security;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Service;

import fr.upec.cefisi.audit.JournalService;
import fr.upec.cefisi.user.AppUser;
import fr.upec.cefisi.user.UserService;
import jakarta.servlet.http.HttpServletRequest;

@Service
public class AuthService {

	private final AuthenticationManager authenticationManager;

	private final UserService userService;

	private final JournalService journalService;

	public AuthService(AuthenticationManager authenticationManager, UserService userService,
			JournalService journalService) {
		this.authenticationManager = authenticationManager;
		this.userService = userService;
		this.journalService = journalService;
	}

	public AppUser login(String email, String password, HttpServletRequest request) {
		Authentication authentication = authenticationManager
			.authenticate(new UsernamePasswordAuthenticationToken(email.trim().toLowerCase(), password));

		SecurityContext context = SecurityContextHolder.createEmptyContext();
		context.setAuthentication(authentication);
		SecurityContextHolder.setContext(context);
		if (request.getSession(false) != null) {
			request.changeSessionId();
		}
		request.getSession(true)
			.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);

		userService.touchLogin(email);
		AppUser user = userService.findByEmail(email);
		journalService.log("connexion", "Connexion réussie", "Espace sécurisé", user.getExternalId(),
				user.getPrenom() + " " + user.getNom(), "succes");
		return user;
	}
}
