CREATE TABLE Role(
   id_role INT,
   libelle VARCHAR(30) NOT NULL,
   PRIMARY KEY(id_role),
   UNIQUE(libelle)
);

CREATE TABLE Formation(
   id_formation INT,
   titre VARCHAR(150) NOT NULL,
   niveau VARCHAR(50) NOT NULL,
   duree VARCHAR(50),
   objectifs TEXT,
   programme TEXT,
   financement TEXT,
   debouches TEXT,
   plaquette VARCHAR(255),
   PRIMARY KEY(id_formation)
);

CREATE TABLE MessageContact(
   id_message INT,
   nom VARCHAR(100) NOT NULL,
   email VARCHAR(255) NOT NULL,
   objet VARCHAR(150) NOT NULL,
   message TEXT NOT NULL,
   date_envoi TIMESTAMP NOT NULL,
   consentement BOOLEAN NOT NULL,
   PRIMARY KEY(id_message)
);

CREATE TABLE MembreEquipe(
   id_membre INT,
   nom VARCHAR(100) NOT NULL,
   fonction VARCHAR(100) NOT NULL,
   biographie TEXT,
   photo VARCHAR(255),
   PRIMARY KEY(id_membre)
);

CREATE TABLE Parametre(
   cle VARCHAR(100),
   valeur TEXT NOT NULL,
   PRIMARY KEY(cle)
);

CREATE TABLE Utilisateur(
   id_utilisateur INT,
   identifiant VARCHAR(50) NOT NULL,
   nom VARCHAR(100) NOT NULL,
   prenom VARCHAR(100) NOT NULL,
   email VARCHAR(255) NOT NULL,
   mot_de_passe_hash VARCHAR(255) NOT NULL,
   actif BOOLEAN NOT NULL,
   date_creation TIMESTAMP NOT NULL,
   id_role INT NOT NULL,
   PRIMARY KEY(id_utilisateur),
   UNIQUE(identifiant),
   UNIQUE(email),
   CONSTRAINT AVOIR FOREIGN KEY(id_role) REFERENCES Role(id_role)
);

CREATE TABLE Session(
   id_session INT,
   date_debut DATE NOT NULL,
   date_fin DATE,
   lieu VARCHAR(150),
   statut_recrutement VARCHAR(30) NOT NULL,
   id_formation INT NOT NULL,
   PRIMARY KEY(id_session),
   CONSTRAINT PROPOSER FOREIGN KEY(id_formation) REFERENCES Formation(id_formation)
);

CREATE TABLE S_inscrire(
   id_utilisateur INT,
   id_session INT,
   date_inscription DATE NOT NULL,
   statut VARCHAR(30) NOT NULL,
   PRIMARY KEY(id_utilisateur, id_session),
   FOREIGN KEY(id_utilisateur) REFERENCES Utilisateur(id_utilisateur),
   FOREIGN KEY(id_session) REFERENCES Session(id_session)
);

CREATE TABLE Dossier(
   id_dossier INT,
   nom VARCHAR(150) NOT NULL,
   date_creation TIMESTAMP NOT NULL,
   id_formation INT NOT NULL,
   id_dossier_parent INT,
   id_createur INT NOT NULL,
   PRIMARY KEY(id_dossier),
   CONSTRAINT REGROUPER FOREIGN KEY(id_formation) REFERENCES Formation(id_formation),
   CONSTRAINT CONTENIR FOREIGN KEY(id_dossier_parent) REFERENCES Dossier(id_dossier),
   CONSTRAINT CREER FOREIGN KEY(id_createur) REFERENCES Utilisateur(id_utilisateur)
);

CREATE TABLE Document(
   id_document INT,
   titre VARCHAR(150) NOT NULL,
   fichier VARCHAR(255) NOT NULL,
   type_document VARCHAR(10) NOT NULL,
   date_depot TIMESTAMP NOT NULL,
   id_dossier INT NOT NULL,
   id_auteur INT NOT NULL,
   PRIMARY KEY(id_document),
   CONSTRAINT RANGER FOREIGN KEY(id_dossier) REFERENCES Dossier(id_dossier),
   CONSTRAINT DEPOSER FOREIGN KEY(id_auteur) REFERENCES Utilisateur(id_utilisateur)
);

CREATE TABLE Page(
   id_page INT,
   adresse VARCHAR(150) NOT NULL,
   titre VARCHAR(150) NOT NULL,
   contenu TEXT,
   publiee BOOLEAN NOT NULL,
   date_creation TIMESTAMP NOT NULL,
   date_modification TIMESTAMP,
   id_auteur INT NOT NULL,
   PRIMARY KEY(id_page),
   UNIQUE(adresse),
   CONSTRAINT REDIGER FOREIGN KEY(id_auteur) REFERENCES Utilisateur(id_utilisateur)
);

CREATE TABLE JournalConnexion(
   id_journal INT,
   adresse_ip VARCHAR(45) NOT NULL,
   date_heure TIMESTAMP NOT NULL,
   resultat VARCHAR(20) NOT NULL,
   blocage BOOLEAN NOT NULL,
   id_utilisateur INT,
   PRIMARY KEY(id_journal),
   CONSTRAINT CONCERNER FOREIGN KEY(id_utilisateur) REFERENCES Utilisateur(id_utilisateur)
);