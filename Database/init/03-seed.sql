-- Reference data: the 4 roles of the specification (F9)
INSERT INTO role (label) VALUES ('SUPER_ADMIN'), ('ADMIN'), ('TEACHER'), ('STUDENT');

-- Permissions (F9). The default matrix below is a hypothesis to confirm with the client.
INSERT INTO permission (code, description) VALUES
 ('DOCUMENT_READ', 'View and download documents'),
 ('DOCUMENT_MANAGE_OWN', 'Create, edit and delete own documents'),
 ('DOCUMENT_MANAGE_ALL', 'Create, edit and delete any document'),
 ('FOLDER_READ', 'View folders'),
 ('FOLDER_MANAGE_OWN', 'Create and edit own folders'),
 ('FOLDER_MANAGE_ALL', 'Create and edit any folder'),
 ('FOLDER_DELETE', 'Delete folders'),
 ('USER_MANAGE', 'Manage accounts and unlock users'),
 ('ENROLLMENT_MANAGE', 'Manage enrollments'),
 ('CONTENT_MANAGE', 'Manage pages, trainings, sessions, team and media'),
 ('MESSAGE_MANAGE', 'Read and process contact messages'),
 ('AUDIT_READ', 'Read the change history'),
 ('ROLE_READ', 'View roles and permissions'),
 ('ROLE_MANAGE', 'Edit the permissions of roles'),
 ('SETTING_MANAGE', 'Edit settings and security policy');

INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission FROM role r CROSS JOIN permission p WHERE r.label = 'SUPER_ADMIN';

INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission FROM role r JOIN permission p ON p.code NOT IN ('ROLE_MANAGE', 'SETTING_MANAGE') WHERE r.label = 'ADMIN';

INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission FROM role r JOIN permission p
  ON p.code IN ('DOCUMENT_READ', 'DOCUMENT_MANAGE_OWN', 'FOLDER_READ', 'FOLDER_MANAGE_OWN', 'MESSAGE_MANAGE') WHERE r.label = 'TEACHER';

INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission FROM role r JOIN permission p
  ON p.code IN ('DOCUMENT_READ', 'FOLDER_READ') WHERE r.label = 'STUDENT';
