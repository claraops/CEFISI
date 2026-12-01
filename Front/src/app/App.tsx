import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { ApprochePage } from '@/pages/ApprochePage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { ContactPage } from '@/pages/ContactPage'
import { EquipePage } from '@/pages/EquipePage'
import { FormationDetailPage } from '@/pages/FormationDetailPage'
import { FormationsPage } from '@/pages/FormationsPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SiteMapPage } from '@/pages/SiteMapPage'

/**
 * Point d'entrée du frontend public CEFISI.
 * Les pages partagent un layout unique (en-tête, contenu, pied de page).
 */
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="formations" element={<FormationsPage />} />
          <Route path="formations/:slug" element={<FormationDetailPage />} />
          <Route path="approche" element={<ApprochePage />} />
          <Route path="equipe" element={<EquipePage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="mentions-legales" element={<ComingSoonPage title="Mentions légales" />} />
          <Route
            path="politique-de-confidentialite"
            element={<ComingSoonPage title="Politique de confidentialité" />}
          />
          <Route path="plan-du-site" element={<SiteMapPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
