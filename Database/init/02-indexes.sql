-- Index sur les cles etrangeres (PostgreSQL n'en cree pas automatiquement)
CREATE INDEX idx_utilisateur_role ON Utilisateur(id_role);
CREATE INDEX idx_session_formation ON Session(id_formation);
CREATE INDEX idx_inscrire_session ON S_inscrire(id_session);
CREATE INDEX idx_dossier_formation ON Dossier(id_formation);
CREATE INDEX idx_dossier_parent ON Dossier(id_dossier_parent);
CREATE INDEX idx_dossier_createur ON Dossier(id_createur);
CREATE INDEX idx_document_dossier ON Document(id_dossier);
CREATE INDEX idx_document_auteur ON Document(id_auteur);
CREATE INDEX idx_page_auteur ON Page(id_auteur);
CREATE INDEX idx_journal_utilisateur ON JournalConnexion(id_utilisateur);
CREATE INDEX idx_journal_ip_date ON JournalConnexion(adresse_ip, date_heure);
