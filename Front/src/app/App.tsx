import { HomePage } from '@/pages/HomePage'

/**
 * Point d'entrée du frontend public CEFISI.
 * Les prochains lots ajouteront les pages Formations, Approche, Équipe et Contact.
 */
export function App() {
  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-[4px] focus:bg-base-100 focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-base-content focus:shadow-lg"
      >
        Aller au contenu principal
      </a>
      <HomePage />
    </>
  )
}
