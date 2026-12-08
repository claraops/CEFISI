import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/lib/auth/AuthProvider'
import { RouteErrorListener } from '@/lib/auth/RouteErrorListener'
import { RequireRole } from '@/lib/auth/RequireRole'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Layout } from '@/components/layout/Layout'
import { ApprochePage } from '@/pages/ApprochePage'
import { PageBySlug, PublicPage } from '@/pages/PublicPage'
import { ContactPage } from '@/pages/ContactPage'
import { ForgotPasswordPage } from '@/pages/admin/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/admin/ResetPasswordPage'
import { ForbiddenPage, ServerErrorPage, SessionExpiredPage } from '@/pages/ErrorPages'
import { EquipePage } from '@/pages/EquipePage'
import { FormationDetailPage } from '@/pages/FormationDetailPage'
import { FormationsPage } from '@/pages/FormationsPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SiteMapPage } from '@/pages/SiteMapPage'
import { ContentAdminPage } from '@/pages/admin/ContentAdminPage'
import { DossierPage } from '@/pages/admin/DossierPage'
import { DossiersPage } from '@/pages/admin/DossiersPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { DocumentsAdminPage } from '@/pages/admin/DocumentsAdminPage'
import { IntranetHomePage } from '@/pages/admin/IntranetHomePage'
import { JournalAdminPage } from '@/pages/admin/JournalAdminPage'
import { LoginPage } from '@/pages/admin/LoginPage'
import { MediaAdminPage } from '@/pages/admin/MediaAdminPage'
import { ProfilePage } from '@/pages/admin/ProfilePage'
import { MessagesAdminPage } from '@/pages/admin/MessagesAdminPage'
import { RolesAdminPage } from '@/pages/admin/RolesAdminPage'
import { SecuritySettingsPage } from '@/pages/admin/SecuritySettingsPage'
import { SettingsAdminPage } from '@/pages/admin/SettingsAdminPage'
import { TeamAdminPage } from '@/pages/admin/TeamAdminPage'
import { UsersAdminPage } from '@/pages/admin/UsersAdminPage'

/**
 * Point d'entrée du frontend CEFISI.
 *
 * - Le site public partage le layout en-tête / contenu / pied de page.
 * - L'administration et l'intranet utilisent un shell protégé et une navigation par rôle.
 * - Les données sont simulées localement, mais les écrans sont prêts pour l'API.
 */
export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RouteErrorListener />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="formations" element={<FormationsPage />} />
            <Route path="formations/:slug" element={<FormationDetailPage />} />
            <Route path="approche" element={<ApprochePage />} />
            <Route path="equipe" element={<EquipePage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="mentions-legales" element={<PublicPage slug="legal-notice" />} />
            <Route path="politique-de-confidentialite" element={<PublicPage slug="privacy-policy" />} />
            <Route path="pages/:slug" element={<PageBySlug />} />
            <Route path="plan-du-site" element={<SiteMapPage />} />
            <Route path="403" element={<ForbiddenPage />} />
            <Route path="500" element={<ServerErrorPage />} />
            <Route path="session-expiree" element={<SessionExpiredPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="admin/login" element={<LoginPage />} />
          <Route path="admin/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
          <Route path="admin/reinitialiser-mot-de-passe" element={<ResetPasswordPage />} />

          <Route
            path="admin"
            element={
              <RequireRole roles={['super_admin', 'admin']}>
                <AdminLayout variant="admin" />
              </RequireRole>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="contenus" element={<ContentAdminPage />} />
            <Route path="documents" element={<DocumentsAdminPage />} />
            <Route path="messages" element={<MessagesAdminPage />} />
            <Route path="utilisateurs" element={<UsersAdminPage />} />
            <Route path="equipe" element={<TeamAdminPage />} />
            <Route path="medias" element={<MediaAdminPage />} />
            <Route path="profil" element={<ProfilePage />} />
            <Route
              path="roles"
              element={
                <RequireRole roles={['super_admin', 'admin']}>
                  <RolesAdminPage />
                </RequireRole>
              }
            />
            <Route
              path="parametres"
              element={
                <RequireRole roles={['super_admin']}>
                  <SettingsAdminPage />
                </RequireRole>
              }
            />
            <Route
              path="securite"
              element={
                <RequireRole roles={['super_admin']}>
                  <SecuritySettingsPage />
                </RequireRole>
              }
            />
            <Route
              path="historique"
              element={
                <RequireRole roles={['super_admin', 'admin']}>
                  <JournalAdminPage />
                </RequireRole>
              }
            />
          </Route>

          <Route
            path="intranet"
            element={
              <RequireRole roles={['super_admin', 'admin', 'enseignant', 'etudiant']}>
                <AdminLayout variant="intranet" />
              </RequireRole>
            }
          >
            <Route index element={<IntranetHomePage />} />
            <Route path="profil" element={<ProfilePage />} />
            <Route path="dossiers" element={<DossiersPage />} />
            <Route path="dossiers/:id" element={<DossierPage />} />
            <Route path="documents" element={<DocumentsAdminPage variant="intranet" />} />
            <Route
              path="messages"
              element={
                <RequireRole roles={['enseignant']}>
                  <MessagesAdminPage />
                </RequireRole>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
