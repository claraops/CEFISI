-- Indexes on foreign keys (PostgreSQL does not create them automatically)
CREATE INDEX idx_user_role ON app_user (id_role);
CREATE INDEX idx_session_training ON training_session (id_training);
CREATE INDEX idx_enrollment_session ON enrollment (id_session);
CREATE INDEX idx_folder_training ON folder (id_training);
CREATE INDEX idx_folder_parent ON folder (id_parent_folder);
CREATE INDEX idx_folder_creator ON folder (id_creator);
CREATE INDEX idx_document_folder ON document (id_folder);
CREATE INDEX idx_document_author ON document (id_author);
CREATE INDEX idx_page_author ON page (id_author);
CREATE INDEX idx_login_log_user ON login_log (id_user);
CREATE INDEX idx_login_log_ip_date ON login_log (ip_address, logged_at);

CREATE INDEX idx_role_permission_permission ON role_permission (id_permission);
CREATE INDEX idx_audit_log_created_at ON audit_log (created_at);
CREATE INDEX idx_media_author ON media (id_author);
CREATE INDEX idx_training_published ON training (published);
CREATE INDEX idx_session_start_date ON training_session (start_date);
CREATE INDEX idx_contact_message_status ON contact_message (status);
CREATE INDEX idx_team_member_order ON team_member (sort_order);
