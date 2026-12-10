import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { assets } from '@/config/assets'
import { usePageMeta } from '@/lib/usePageMeta'

type AuthCardProps = {
  title: string
  description?: string
  pageTitle: string
  children: ReactNode
}

/** Gabarit centré des écrans de compte (mot de passe oublié, réinitialisation). */
export function AuthCard({ title, description, pageTitle, children }: AuthCardProps) {
  usePageMeta({ title: pageTitle, description: description ?? title })

  return (
    <main className="grid min-h-screen place-items-center bg-base-200 px-4 py-10">
      <div className="flex w-full max-w-md flex-col gap-6 rounded border border-brand-line bg-white p-6 sm:p-8">
        <Link to="/" className="w-fit">
          <img src={assets.logo} alt="CEFISI" className="h-10 w-auto object-contain" />
        </Link>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-ink">{title}</h1>
          {description ? (
            <p className="text-sm leading-6 text-brand-muted">{description}</p>
          ) : null}
        </div>
        {children}
      </div>
    </main>
  )
}
