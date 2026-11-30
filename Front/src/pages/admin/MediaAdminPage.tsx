import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  Copy,
  FileText,
  Image as ImageIcon,
  ImagePlus,
  Link2,
  Search,
  Trash2,
  Upload,
} from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import type { MediaRecord } from '@/lib/db/types'
import { formatDate } from '@/lib/format'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  StatCard,
  fieldClassName,
} from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

type MediaDraft = {
  nom: string
  url: string
  type: MediaRecord['type']
  categorie: string
  taille: string
}

function emptyDraft(): MediaDraft {
  return {
    nom: '',
    url: '',
    type: 'image',
    categorie: 'Général',
    taille: '',
  }
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

export function MediaAdminPage() {
  const { user } = useAuth()
  const database = useDatabase()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('toutes')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [draft, setDraft] = useState<MediaDraft>(emptyDraft)
  const [notice, setNotice] = useState('')

  const actorName = user ? `${user.prenom} ${user.nom}` : 'Administrateur'

  const categories = Array.from(new Set(database.medias.map((media) => media.categorie))).sort()

  const medias = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return [...database.medias]
      .filter((media) => category === 'toutes' || media.categorie === category)
      .filter((media) =>
        normalized === ''
          ? true
          : [media.nom, media.categorie, media.url].join(' ').toLowerCase().includes(normalized),
      )
      .sort((a, b) => b.creeLe.localeCompare(a.creeLe))
  }, [category, database.medias, query])

  const imageCount = database.medias.filter((media) => media.type === 'image').length
  const documentCount = database.medias.filter((media) => media.type === 'document').length

  function openCreate() {
    setDraft(emptyDraft())
    setNotice('')
    setIsModalOpen(true)
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const applyFile = (url: string) => {
      setDraft((current) => ({
        ...current,
        nom: current.nom || file.name.replace(/\.[^.]+$/, ''),
        url,
        type: file.type.startsWith('image/') ? 'image' : 'document',
        taille: formatFileSize(file.size),
      }))
    }

    if (file.size > 1_200_000) {
      setNotice(
        'Fichier supérieur à 1,2 Mo : utilisez plutôt une URL externe dans cette démonstration locale.',
      )
      return
    }

    const reader = new FileReader()
    reader.onload = () => applyFile(typeof reader.result === 'string' ? reader.result : '')
    reader.readAsDataURL(file)
  }

  function save() {
    if (draft.url.trim() === '') {
      setNotice('Ajoutez un fichier ou renseignez une URL.')
      return
    }

    const nom =
      draft.nom.trim() ||
      draft.url.split('/').pop()?.split('?')[0] ||
      'Média sans nom'

    dataStore.addMedia({
      nom,
      url: draft.url,
      type: draft.type,
      categorie: draft.categorie.trim() || 'Général',
      taille: draft.taille.trim() || '—',
    })
    dataStore.addJournal({
      type: 'systeme',
      action: 'Ajout d’un média',
      cible: nom,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })

    setIsModalOpen(false)
    setDraft(emptyDraft())
  }

  function remove(media: MediaRecord) {
    if (!window.confirm(`Supprimer le média « ${media.nom} » ?`)) {
      return
    }

    dataStore.deleteMedia(media.id)
    dataStore.addJournal({
      type: 'systeme',
      action: 'Suppression d’un média',
      cible: media.nom,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  async function copyUrl(media: MediaRecord) {
    try {
      await navigator.clipboard.writeText(media.url)
      setNotice(`URL de « ${media.nom} » copiée dans le presse-papiers.`)
    } catch {
      setNotice(`URL : ${media.url}`)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Médias"
        title="Bibliothèque de médias"
        description="Centralisez les images et fichiers utilisés sur le site et dans les contenus."
        actions={
          <Button size="sm" onClick={openCreate}>
            <ImagePlus className="size-4" aria-hidden="true" />
            Ajouter un média
          </Button>
        }
      />

      {notice ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-900">
          <span className="break-all">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="shrink-0 font-bold text-sky-700 hover:text-sky-900"
          >
            Fermer
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Médias"
          value={database.medias.length}
          detail="Bibliothèque locale"
          icon={<ImageIcon className="size-5" aria-hidden="true" />}
          tone="sky"
        />
        <StatCard
          label="Images"
          value={imageCount}
          detail="Portraits, logos, illustrations"
          icon={<ImagePlus className="size-5" aria-hidden="true" />}
          tone="teal"
        />
        <StatCard
          label="Fichiers"
          value={documentCount}
          detail="Documents et ressources"
          icon={<FileText className="size-5" aria-hidden="true" />}
          tone="amber"
        />
      </div>

      <Panel>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un média…"
              className="h-11 w-full rounded-xl border border-brand-line bg-slate-50 pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none"
              aria-label="Rechercher un média"
            />
          </div>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-11 rounded-xl border border-brand-line bg-slate-50 px-3 text-sm font-medium text-ink focus:border-sky-400 focus:bg-white focus:outline-none"
            aria-label="Filtrer par catégorie"
          >
            <option value="toutes">Toutes les catégories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {medias.length === 0 ? (
          <EmptyState
            icon={<ImageIcon className="size-6" aria-hidden="true" />}
            title="Aucun média"
            description="Ajoutez une image ou un fichier pour l’utiliser dans les contenus du site."
            action={<Button onClick={openCreate}>Ajouter un média</Button>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {medias.map((media) => (
              <article
                key={media.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-brand-line/80 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  {media.type === 'image' ? (
                    <img
                      src={media.url}
                      alt={media.nom}
                      className="size-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-slate-300">
                      <FileText className="size-10" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-ink backdrop-blur">
                    {media.categorie}
                  </span>
                  {media.url.startsWith('data:') ? (
                    <span className="absolute top-2 right-2 rounded-full bg-teal-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                      Local
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="line-clamp-2 text-sm font-bold text-ink">{media.nom}</h3>
                  <p className="text-[11px] text-slate-400">
                    {media.taille} · {formatDate(media.creeLe)}
                  </p>
                  <div className="mt-auto flex items-center gap-1 border-t border-brand-line pt-3">
                    <button
                      type="button"
                      onClick={() => copyUrl(media)}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-sky-50 hover:text-sky-700"
                      aria-label={`Copier l’URL de ${media.nom}`}
                      title="Copier l’URL"
                    >
                      <Copy className="size-4" aria-hidden="true" />
                    </button>
                    <a
                      href={media.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                      aria-label={`Ouvrir ${media.nom}`}
                      title="Ouvrir"
                    >
                      <Link2 className="size-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => remove(media)}
                      className="ml-auto inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Supprimer ${media.nom}`}
                      title="Supprimer"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>

      <div className="flex flex-wrap gap-2">
        <Badge variant="muted">Les médias sont stockés localement en démonstration.</Badge>
        <Badge variant="outline">Taille maximale d’un fichier local : 1,2 Mo</Badge>
      </div>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Ajouter un média"
        description="Importez un fichier ou référencez une URL existante."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={save}>Ajouter le média</Button>
          </>
        }
      >
        {notice ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {notice}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold tracking-wide text-slate-600 uppercase">Fichier</span>
          <div className="flex flex-col gap-2 rounded-xl border border-dashed border-brand-line bg-slate-50 p-3 sm:flex-row sm:items-center">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
              <Upload className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">
                {draft.taille || 'Aucun fichier importé'}
              </p>
              <p className="text-[11px] text-brand-muted">Image ou document · 1,2 Mo max</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
              onChange={handleFile}
              className="hidden"
            />
            <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
              Parcourir
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom" htmlFor="media-name" className="sm:col-span-2">
            <input
              id="media-name"
              value={draft.nom}
              onChange={(event) => setDraft({ ...draft, nom: event.target.value })}
              className={fieldClassName}
              placeholder="Portrait — Manon Oubekkou"
            />
          </Field>
          <Field label="Catégorie" htmlFor="media-category">
            <input
              id="media-category"
              value={draft.categorie}
              onChange={(event) => setDraft({ ...draft, categorie: event.target.value })}
              className={fieldClassName}
              placeholder="Équipe, Identité, Pédagogie…"
            />
          </Field>
          <Field label="Type" htmlFor="media-type">
            <select
              id="media-type"
              value={draft.type}
              onChange={(event) =>
                setDraft({ ...draft, type: event.target.value as MediaRecord['type'] })
              }
              className={fieldClassName}
            >
              <option value="image">Image</option>
              <option value="document">Document</option>
            </select>
          </Field>
          <Field label="URL du média" htmlFor="media-url" className="sm:col-span-2">
            <input
              id="media-url"
              value={draft.url.startsWith('data:') ? '' : draft.url}
              onChange={(event) => setDraft({ ...draft, url: event.target.value })}
              className={fieldClassName}
              placeholder="https://… ou /assets/…"
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
