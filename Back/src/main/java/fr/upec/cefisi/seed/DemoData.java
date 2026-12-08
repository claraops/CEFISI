package fr.upec.cefisi.seed;

import java.util.ArrayList;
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

/** Réplique de la base de démonstration du front, lue depuis le JSON. */
public class DemoData {

	public int version = 2;

	public List<AppUser> utilisateurs = new ArrayList<>();

	public List<Training> formations = new ArrayList<>();

	public List<TrainingSession> sessions = new ArrayList<>();

	public List<DocumentEntity> documents = new ArrayList<>();

	public List<ContactMessage> messages = new ArrayList<>();

	public List<TeamMember> equipe = new ArrayList<>();

	public List<MediaEntity> medias = new ArrayList<>();

	public Parametres parametres = Parametres.defaults();

	public List<JournalEntry> journal = new ArrayList<>();
}
