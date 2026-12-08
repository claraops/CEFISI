-- Intégration du front CEFISI : colonnes et tables attendues par l'API Spring Boot.
-- Ce script s'exécute après 01-schema.sql, 02-indexes.sql et 03-seed.sql.

-- ---------------------------------------------------------------------------
-- Comptes utilisateurs
-- ---------------------------------------------------------------------------
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS external_id VARCHAR(60) UNIQUE;
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS phone VARCHAR(50);
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS position VARCHAR(150);
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'actif';
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS role_code VARCHAR(30);
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS last_login_at VARCHAR(40);
ALTER TABLE app_user ALTER COLUMN created_at DROP DEFAULT;
ALTER TABLE app_user ALTER COLUMN created_at TYPE VARCHAR(40)
	USING to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS');

-- ---------------------------------------------------------------------------
-- Formations
-- ---------------------------------------------------------------------------
ALTER TABLE training ADD COLUMN IF NOT EXISTS external_id VARCHAR(150) UNIQUE;
ALTER TABLE training ADD COLUMN IF NOT EXISTS short_title VARCHAR(100);
ALTER TABLE training ADD COLUMN IF NOT EXISTS tagline TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS level_badge VARCHAR(100);
ALTER TABLE training ADD COLUMN IF NOT EXISTS duration_badge VARCHAR(100);
ALTER TABLE training ADD COLUMN IF NOT EXISTS next_session VARCHAR(100);
ALTER TABLE training ADD COLUMN IF NOT EXISTS next_session_short VARCHAR(100);
ALTER TABLE training ADD COLUMN IF NOT EXISTS price VARCHAR(50);
ALTER TABLE training ADD COLUMN IF NOT EXISTS status VARCHAR(20);
ALTER TABLE training ADD COLUMN IF NOT EXISTS status_label VARCHAR(100);
ALTER TABLE training ADD COLUMN IF NOT EXISTS target_audience TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS prerequisites TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS blocks TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS outcomes TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS evaluation TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS certification TEXT;
ALTER TABLE training ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT true;
ALTER TABLE training ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;
ALTER TABLE training ADD COLUMN IF NOT EXISTS cover_accent VARCHAR(20);
ALTER TABLE training ADD COLUMN IF NOT EXISTS updated_at VARCHAR(40);
ALTER TABLE training ALTER COLUMN duration TYPE VARCHAR(255);

-- ---------------------------------------------------------------------------
-- Sessions / rentrées
-- ---------------------------------------------------------------------------
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS external_id VARCHAR(60) UNIQUE;
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS formation_slug VARCHAR(150);
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS label VARCHAR(150);
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS mode VARCHAR(30);
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS places INT DEFAULT 0;
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS enrolled_count INT DEFAULT 0;
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS note TEXT;
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT true;
ALTER TABLE training_session ADD COLUMN IF NOT EXISTS updated_at VARCHAR(40);
ALTER TABLE training_session ALTER COLUMN id_training DROP NOT NULL;
ALTER TABLE training_session ALTER COLUMN start_date TYPE VARCHAR(20)
	USING to_char(start_date, 'YYYY-MM-DD');

-- ---------------------------------------------------------------------------
-- Documents
-- ---------------------------------------------------------------------------
ALTER TABLE document ADD COLUMN IF NOT EXISTS external_id VARCHAR(60) UNIQUE;
ALTER TABLE document ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE document ADD COLUMN IF NOT EXISTS category VARCHAR(30);
ALTER TABLE document ADD COLUMN IF NOT EXISTS file_name VARCHAR(255);
ALTER TABLE document ADD COLUMN IF NOT EXISTS file_size VARCHAR(30);
ALTER TABLE document ADD COLUMN IF NOT EXISTS visibility TEXT;
ALTER TABLE document ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT true;
ALTER TABLE document ADD COLUMN IF NOT EXISTS author_external_id VARCHAR(60);
ALTER TABLE document ADD COLUMN IF NOT EXISTS updated_at VARCHAR(40);
ALTER TABLE document ADD COLUMN IF NOT EXISTS download_count INT DEFAULT 0;
ALTER TABLE document ALTER COLUMN id_folder DROP NOT NULL;
ALTER TABLE document ALTER COLUMN id_author DROP NOT NULL;
ALTER TABLE document ALTER COLUMN uploaded_at DROP DEFAULT;
ALTER TABLE document ALTER COLUMN uploaded_at TYPE VARCHAR(40)
	USING to_char(uploaded_at, 'YYYY-MM-DD"T"HH24:MI:SS');

-- ---------------------------------------------------------------------------
-- Messages de contact
-- ---------------------------------------------------------------------------
ALTER TABLE contact_message ADD COLUMN IF NOT EXISTS external_id VARCHAR(60) UNIQUE;
ALTER TABLE contact_message ADD COLUMN IF NOT EXISTS phone VARCHAR(50);
ALTER TABLE contact_message ADD COLUMN IF NOT EXISTS status VARCHAR(20);
ALTER TABLE contact_message ADD COLUMN IF NOT EXISTS handled_at VARCHAR(40);
ALTER TABLE contact_message ADD COLUMN IF NOT EXISTS reply TEXT;
ALTER TABLE contact_message ALTER COLUMN sent_at DROP DEFAULT;
ALTER TABLE contact_message ALTER COLUMN sent_at TYPE VARCHAR(40)
	USING to_char(sent_at, 'YYYY-MM-DD"T"HH24:MI:SS');

-- ---------------------------------------------------------------------------
-- Équipe
-- ---------------------------------------------------------------------------
ALTER TABLE team_member ADD COLUMN IF NOT EXISTS external_id VARCHAR(60) UNIQUE;
ALTER TABLE team_member ADD COLUMN IF NOT EXISTS focus VARCHAR(150);
ALTER TABLE team_member ADD COLUMN IF NOT EXISTS expertise TEXT;
ALTER TABLE team_member ADD COLUMN IF NOT EXISTS leadership BOOLEAN DEFAULT false;
ALTER TABLE team_member ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0;
ALTER TABLE team_member ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT true;

-- ---------------------------------------------------------------------------
-- Médiathèque
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media (
	id_media INT GENERATED BY DEFAULT AS IDENTITY,
	external_id VARCHAR(60) UNIQUE,
	name VARCHAR(150),
	url VARCHAR(255),
	type VARCHAR(20),
	category VARCHAR(100),
	size VARCHAR(30),
	created_at VARCHAR(40),
	PRIMARY KEY (id_media)
);

-- ---------------------------------------------------------------------------
-- Journal d'audit
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_log (
	id_log INT GENERATED BY DEFAULT AS IDENTITY,
	external_id VARCHAR(60) UNIQUE,
	type VARCHAR(30),
	action VARCHAR(200),
	target VARCHAR(255),
	actor_external_id VARCHAR(60),
	actor_name VARCHAR(150),
	created_at VARCHAR(40),
	status VARCHAR(20),
	PRIMARY KEY (id_log)
);

-- ---------------------------------------------------------------------------
-- Paramètres du site (ligne unique au format JSON)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app_settings (
	id BIGINT,
	payload TEXT,
	updated_at VARCHAR(40),
	PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_media_external ON media (external_id);
CREATE INDEX IF NOT EXISTS idx_audit_external ON audit_log (external_id);
