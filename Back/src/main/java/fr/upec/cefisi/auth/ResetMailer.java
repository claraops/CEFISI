package fr.upec.cefisi.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/** Sends the reset link by SMTP when spring.mail.host is set, otherwise writes it to the log (development). */
@Component
public class ResetMailer {

	private static final Logger log = LoggerFactory.getLogger(ResetMailer.class);

	private final ObjectProvider<JavaMailSender> sender;
	private final String from;
	private final String smtpHost;

	public ResetMailer(ObjectProvider<JavaMailSender> sender,
			@Value("${app.mail.from:no-reply@cefisi.local}") String from,
			@Value("${spring.mail.host:}") String smtpHost) {
		this.sender = sender;
		this.from = from;
		this.smtpHost = smtpHost;
	}

	public void sendResetLink(AppUser user, String link) {
		JavaMailSender mailSender = sender.getIfAvailable();
		if (mailSender == null || smtpHost.isBlank()) {
			log.info("Password reset link for {} (no SMTP configured): {}", user.getUsername(), link);
			return;
		}
		SimpleMailMessage message = new SimpleMailMessage();
		message.setFrom(from);
		message.setTo(user.getEmail());
		message.setSubject("CEFISI : reinitialisation de votre mot de passe");
		message.setText("Bonjour " + user.getFirstName() + ",\n\nPour choisir un nouveau mot de passe, ouvrez ce lien "
				+ "(valable 1 heure, utilisable une seule fois) :\n" + link
				+ "\n\nSi vous n'etes pas a l'origine de cette demande, ignorez ce message.");
		mailSender.send(message);
	}
}
