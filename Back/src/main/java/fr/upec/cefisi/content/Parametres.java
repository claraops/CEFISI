package fr.upec.cefisi.content;

/** Paramètres du site, sérialisés en JSON dans une ligne de configuration. */
public class Parametres {

	public String nomSite = "CEFISI";
	public String accroche = "La reconversion agile en informatique d'entreprise";
	public String email = "contact@cefisi.com";
	public String telephone = "";
	public String whatsapp = "";
	public String adresse = "";
	public double latitude = 0;
	public double longitude = 0;
	public String candidatureUrl = "https://candidatures-cefisi.com";
	public String infoMeetingUrl = "";
	public String linkedinUrl = "";
	public boolean annonceActive = false;
	public String annonceTexte = "";
	public boolean maintenance = false;
	public String updatedAt = "";

	public static Parametres defaults() {
		return new Parametres();
	}
}
