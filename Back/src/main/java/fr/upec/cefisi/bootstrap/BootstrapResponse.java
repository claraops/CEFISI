package fr.upec.cefisi.bootstrap;

import java.util.List;

import fr.upec.cefisi.audit.JournalEntry;
import fr.upec.cefisi.contact.ContactMessage;
import fr.upec.cefisi.content.Parametres;
import fr.upec.cefisi.content.TeamMember;
import fr.upec.cefisi.formation.Training;
import fr.upec.cefisi.formation.TrainingSession;
import fr.upec.cefisi.intranet.DocumentEntity;
import fr.upec.cefisi.intranet.MediaEntity;
import fr.upec.cefisi.user.AppUser;

/** Charge utile unique consommée par le front au démarrage. */
public record BootstrapResponse(
		int version,
		List<AppUser> utilisateurs,
		List<Training> formations,
		List<TrainingSession> sessions,
		List<DocumentEntity> documents,
		List<ContactMessage> messages,
		List<TeamMember> equipe,
		List<MediaEntity> medias,
		Parametres parametres,
		List<JournalEntry> journal) {
}
