import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { usePublishedTrainings } from '@/lib/trainings'
import { usePublicTeam } from '@/lib/team'

type SiteSearchProps = {
  open: boolean
  onClose: () => void
}

type SearchGroup = 'Formations' | 'Pages' | 'Équipe'

type SearchEntry = {
  id: string
  group: SearchGroup
  label: string
  description: string
  to: string
  keywords: string
}

const groupOrder: SearchGroup[] = ['Formations', 'Pages', 'Équipe']

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function SiteSearch({ open, onClose }: SiteSearchProps) {
  const catalog = usePublishedTrainings()
  const formations = useMemo(() => catalog.data ?? [], [catalog.data])
  const teamState = usePublicTeam()
  const team = useMemo(() => teamState.data ?? [], [teamState.data])
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const inputId = useId()

  const entries = useMemo<SearchEntry[]>(() => {
    const pages: SearchEntry[] = [
      {
        id: 'page-accueil',
        group: 'Pages',
        label: 'Accueil',
        description: 'Présentation du CEFISI et de ses formations',
        to: '/',
        keywords: 'cefisi cfa accueil informatique entreprise',
      },
      {
        id: 'page-formations',
        group: 'Pages',
        label: 'Toutes les formations',
        description: 'Catalogue des parcours certifiants',
        to: '/formations',
        keywords: 'catalogue formations parcours certification',
      },
      {
        id: 'page-approche',
        group: 'Pages',
        label: 'Notre approche',
        description: 'Pédagogie agile, fondamentaux et accompagnement',
        to: '/approche',
        keywords: 'approche pedagogie agile methode valeurs',
      },
      {
        id: 'page-equipe',
        group: 'Pages',
        label: 'L’équipe pédagogique',
        description: 'Intervenants et responsables de formation',
        to: '/equipe',
        keywords: 'equipe formateurs intervenants direction',
      },
      {
        id: 'page-contact',
        group: 'Pages',
        label: 'Contact',
        description: 'Nous écrire, nous appeler ou nous rencontrer',
        to: '/contact',
        keywords: 'contact adresse telephone email reunion information',
      },
      {
        id: 'page-plan',
        group: 'Pages',
        label: 'Plan du site',
        description: 'Toutes les pages du site CEFISI',
        to: '/plan-du-site',
        keywords: 'plan site navigation',
      },
      {
        id: 'page-mentions',
        group: 'Pages',
        label: 'Mentions légales',
        description: 'Informations légales du CEFISI',
        to: '/mentions-legales',
        keywords: 'mentions legales editeur hebergement',
      },
      {
        id: 'page-confidentialite',
        group: 'Pages',
        label: 'Politique de confidentialité',
        description: 'Traitement des données personnelles',
        to: '/politique-de-confidentialite',
        keywords: 'confidentialite donnees personnelles rgpd',
      },
    ]

    const formationEntries: SearchEntry[] = formations.map((formation) => ({
      id: `formation-${formation.slug}`,
      group: 'Formations',
      label: formation.shortTitle,
      description: `${formation.levelBadge}, ${formation.durationBadge}, ${formation.statusLabel}`,
      to: `/formations/${formation.slug}`,
      keywords: [
        formation.title,
        formation.tagline,
        formation.level,
        formation.duration,
        formation.outcomes.join(' '),
      ].join(' '),
    }))

    const teamEntries: SearchEntry[] = team.map((member) => ({
      id: `team-${member.id}`,
      group: 'Équipe',
      label: member.name,
      description: `${member.role}, ${member.focus}`,
      to: '/equipe',
      keywords: [member.role, member.focus, member.expertise.join(' ')].join(' '),
    }))

    return [...formationEntries, ...pages, ...teamEntries]
  }, [formations, team])

  const normalizedQuery = normalize(query.trim())
  const results =
    normalizedQuery === ''
      ? []
      : entries.filter((entry) =>
          normalize(`${entry.label} ${entry.description} ${entry.keywords}`).includes(
            normalizedQuery,
          ),
        )

  const groups = groupOrder
    .map((group) => ({ group, items: results.filter((entry) => entry.group === group) }))
    .filter((section) => section.items.length > 0)

  useEffect(() => {
    if (!open) {
      return
    }

    setQuery('')
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40)
    return () => window.clearTimeout(focusTimer)
  }, [open])

  useEffect(() => {
    if (!open) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  if (!open) {
    return null
  }

  const openResult = (entry: SearchEntry) => {
    onClose()
    navigate(entry.to)
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-ink/45 p-4 pt-16 sm:pt-24"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-2xl border border-brand-line bg-white shadow-soft"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-brand-line px-4 py-3">
          <h2 id={titleId} className="text-sm font-bold text-ink">
            Rechercher sur le site
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-8 items-center justify-center rounded text-brand-muted hover:bg-brand-surface hover:text-ink"
            aria-label="Fermer la recherche"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-brand-line p-3">
          <label htmlFor={inputId} className="sr-only">
            Rechercher une formation, une page ou un intervenant
          </label>
          <div className="flex items-center gap-2 rounded border border-brand-line px-3">
            <Search className="size-4 shrink-0 text-brand-muted" aria-hidden="true" />
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && results[0]) {
                  event.preventDefault()
                  openResult(results[0])
                }
              }}
              placeholder="Formation, métier, page…"
              className="h-11 w-full bg-transparent text-sm text-ink placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {normalizedQuery === '' ? (
            <div className="p-4">
              <p className="text-xs font-medium text-brand-muted">Accès rapides</p>
              <div className="mt-2 grid gap-1 sm:grid-cols-2">
                {[
                  { label: 'Toutes les formations', to: '/formations' },
                  { label: 'Réunions d’information', to: '/contact' },
                  { label: 'L’équipe pédagogique', to: '/equipe' },
                  { label: 'Nous contacter', to: '/contact' },
                ].map((shortcut) => (
                  <Link
                    key={shortcut.label}
                    to={shortcut.to}
                    onClick={onClose}
                    className="rounded px-3 py-2 text-sm text-ink hover:bg-brand-surface"
                  >
                    {shortcut.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {normalizedQuery !== '' && results.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm font-medium text-ink">Aucun résultat pour « {query.trim()} »</p>
              <p className="mt-1 text-sm leading-6 text-brand-muted">
                Essayez un nom de formation, un métier ou une page du site.
              </p>
            </div>
          ) : null}

          {groups.map((section) => (
            <section key={section.group} aria-label={section.group} className="p-2">
              <p className="px-2 py-1 text-xs font-medium text-brand-muted">{section.group}</p>
              <ul>
                {section.items.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      to={entry.to}
                      onClick={onClose}
                      className="block rounded px-3 py-2.5 hover:bg-brand-surface"
                    >
                      <span className="block text-sm font-medium text-ink">{entry.label}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-brand-muted">
                        {entry.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-brand-line px-4 py-2 text-xs text-brand-muted">
          <span>{normalizedQuery === '' ? 'Saisissez votre recherche' : `${results.length} résultat${results.length > 1 ? 's' : ''}`}</span>
          <span>Échap pour fermer</span>
        </div>
      </div>
    </div>
  )
}
