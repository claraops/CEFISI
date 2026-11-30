import { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  ImageIcon,
  Pencil,
  Plus,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { teamPhotos } from '@/config/assets'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import type { MembreEquipe } from '@/lib/db/types'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  Toggle,
  fieldClassName,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

const photoOptions = Object.entries(teamPhotos)

type MemberDraft = {
  name: string
  role: string
  focus: string
  bio: string
  expertise: string
  photo: string
  leadership: boolean
  publie: boolean
}

function emptyDraft(ordre: number): MemberDraft {
  return {
    name: '',
    role: '',
    focus: '',
    bio: '',
    expertise: '',
    photo: photoOptions[ordre % photoOptions.length]?.[1] ?? '',
    leadership: false,
    publie: true,
  }
}

export function TeamAdminPage() {
  const { user } = useAuth()
  const database = useDatabase()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editing, setEditing] = useState<MembreEquipe | null>(null)
  const [draft, setDraft] = useState<MemberDraft>(() => emptyDraft(0))
  const [notice, setNotice] = useState('')

  const actorName = user ? `${user.prenom} ${user.nom}` : 'Administrateur'
  const equipe = [...database.equipe].sort((a, b) => a.ordre - b.ordre)

  function openCreate() {
    setEditing(null)
    setDraft(emptyDraft(database.equipe.length))
    setNotice('')
    setIsModalOpen(true)
  }

  function openEdit(member: MembreEquipe) {
    setEditing(member)
    setDraft({
      name: member.name,
      role: member.role,
      focus: member.focus,
      bio: member.bio,
      expertise: member.expertise.join(', '),
      photo: member.photo,
      leadership: Boolean(member.leadership),
      publie: member.publie,
    })
    setNotice('')
    setIsModalOpen(true)
  }

  function save() {
    if (draft.name.trim() === '' || draft.role.trim() === '') {
      setNotice('Le nom et la fonction sont obligatoires.')
      return
    }

    const payload = {
      name: draft.name.trim(),
      role: draft.role.trim(),
      focus: draft.focus.trim(),
      bio: draft.bio.trim(),
      expertise: draft.expertise
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      photo: draft.photo.trim(),
      leadership: draft.leadership,
      publie: draft.publie,
    }

    if (editing) {
      dataStore.updateMembre(editing.id, payload)
      dataStore.addJournal({
        type: 'contenu',
        action: 'Mise à jour d’un membre de l’équipe',
        cible: payload.name,
        acteurId: user?.id,
        acteurNom: actorName,
        statut: 'succes',
      })
    } else {
      dataStore.addMembre({
        ...payload,
        ordre: equipe.length + 1,
      })
      dataStore.addJournal({
        type: 'contenu',
        action: 'Ajout d’un membre de l’équipe',
        cible: payload.name,
        acteurId: user?.id,
        acteurNom: actorName,
        statut: 'succes',
      })
    }

    setIsModalOpen(false)
    setEditing(null)
  }

  function togglePublish(member: MembreEquipe) {
    dataStore.updateMembre(member.id, { publie: !member.publie })
    dataStore.addJournal({
      type: 'contenu',
      action: member.publie ? 'Retrait d’un membre de l’équipe' : 'Publication d’un membre de l’équipe',
      cible: member.name,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  function move(member: MembreEquipe, direction: -1 | 1) {
    const index = equipe.findIndex((item) => item.id === member.id)
    const target = equipe[index + direction]

    if (!target) {
      return
    }

    dataStore.updateMembre(member.id, { ordre: target.ordre })
    dataStore.updateMembre(target.id, { ordre: member.ordre })
  }

  function remove(member: MembreEquipe) {
    if (!window.confirm(`Retirer ${member.name} de l’équipe pédagogique ?`)) {
      return
    }

    dataStore.deleteMembre(member.id)
    dataStore.addJournal({
      type: 'contenu',
      action: 'Suppression d’un membre de l’équipe',
      cible: member.name,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  const publishedCount = equipe.filter((member) => member.publie).length

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Équipe"
        title="Équipe pédagogique"
        description="Mettez à jour les portraits, les fonctions et les expertises affichés sur la page Équipe."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Ajouter un membre
          </Button>
        }
      />

      {notice ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
          {notice}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">
          <UsersRound className="size-3" aria-hidden="true" />
          {equipe.length} membres
        </Badge>
        <Badge variant="success">{publishedCount} publiés sur le site</Badge>
        <Badge variant="muted">
          {equipe.filter((member) => member.leadership).length} cofondateurs
        </Badge>
      </div>

      <Panel
        title="Ordre d’affichage"
        description="Utilisez les flèches pour modifier l’ordre des portraits sur la page publique."
      >
        {equipe.length === 0 ? (
          <EmptyState
            icon={<UsersRound className="size-6" aria-hidden="true" />}
            title="Aucun membre"
            description="Ajoutez les intervenants qui composent l’équipe pédagogique du CEFISI."
            action={<Button onClick={openCreate}>Ajouter un membre</Button>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {equipe.map((member) => (
              <article
                key={member.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-brand-line/80 bg-white shadow-sm"
              >
                <div className="relative">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={`${member.name}, ${member.role}`}
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center bg-slate-100 text-slate-300">
                      <ImageIcon className="size-8" aria-hidden="true" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-3">
                    <p className="flex items-center gap-1 text-sm font-bold text-white">
                      {member.name}
                      {member.leadership ? (
                        <BadgeCheck className="size-3.5 text-amber-300" aria-hidden="true" />
                      ) : null}
                    </p>
                    <p className="text-[11px] font-medium text-sky-100/85">{member.role}</p>
                  </div>
                  <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-ink backdrop-blur">
                    #{member.ordre}
                  </span>
                  {!member.publie ? (
                    <span className="absolute top-2 right-2 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white">
                      Masqué
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <p className="text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                    {member.focus}
                  </p>
                  <p className="line-clamp-3 text-xs leading-5 text-brand-muted">{member.bio}</p>
                  <div className="flex flex-wrap gap-1">
                    {member.expertise.map((skill) => (
                      <Badge key={skill} variant="muted">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center gap-1 border-t border-brand-line pt-3">
                    <Toggle
                      checked={member.publie}
                      onChange={() => togglePublish(member)}
                      label={`${member.publie ? 'Masquer' : 'Publier'} ${member.name}`}
                    />
                    <button
                      type="button"
                      onClick={() => move(member, -1)}
                      disabled={member.ordre === 1}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink disabled:opacity-30"
                      aria-label={`Monter ${member.name}`}
                    >
                      <ArrowUp className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(member, 1)}
                      disabled={member.ordre === equipe.length}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink disabled:opacity-30"
                      aria-label={`Descendre ${member.name}`}
                    >
                      <ArrowDown className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(member)}
                      className="ml-auto inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                      aria-label={`Modifier ${member.name}`}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(member)}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Supprimer ${member.name}`}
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

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Modifier un membre' : 'Ajouter un membre'}
        description="Ces informations alimentent la page Équipe du site public."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={save}>{editing ? 'Enregistrer' : 'Ajouter le membre'}</Button>
          </>
        }
      >
        {notice ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {notice}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom complet" htmlFor="team-name">
            <input
              id="team-name"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              className={fieldClassName}
              placeholder="Manon Oubekkou"
            />
          </Field>
          <Field label="Fonction" htmlFor="team-role">
            <input
              id="team-role"
              value={draft.role}
              onChange={(event) => setDraft({ ...draft, role: event.target.value })}
              className={fieldClassName}
              placeholder="Cofondatrice · Directrice"
            />
          </Field>
          <Field label="Axe d’expertise" htmlFor="team-focus" className="sm:col-span-2">
            <input
              id="team-focus"
              value={draft.focus}
              onChange={(event) => setDraft({ ...draft, focus: event.target.value })}
              className={fieldClassName}
              placeholder="Stratégie, qualité et développement des parcours"
            />
          </Field>
          <Field label="Biographie" htmlFor="team-bio" className="sm:col-span-2">
            <textarea
              id="team-bio"
              value={draft.bio}
              onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
              className={textareaClassName}
              placeholder="Parcours, expérience et rôle dans l’équipe…"
            />
          </Field>
          <Field
            label="Expertises"
            htmlFor="team-expertise"
            className="sm:col-span-2"
            hint="Séparez les expertises par des virgules."
          >
            <input
              id="team-expertise"
              value={draft.expertise}
              onChange={(event) => setDraft({ ...draft, expertise: event.target.value })}
              className={fieldClassName}
              placeholder="Pilotage, Qualité, Ingénierie de formation"
            />
          </Field>
          <Field label="Photo" htmlFor="team-photo" className="sm:col-span-2">
            <select
              id="team-photo"
              value={
                photoOptions.some(([, url]) => url === draft.photo) ? draft.photo : '__custom'
              }
              onChange={(event) => {
                if (event.target.value !== '__custom') {
                  setDraft({ ...draft, photo: event.target.value })
                }
              }}
              className={fieldClassName}
            >
              {photoOptions.map(([id, url]) => (
                <option key={id} value={url}>
                  Portrait — {id}
                </option>
              ))}
              <option value="__custom">URL personnalisée…</option>
            </select>
          </Field>
          <Field label="URL de la photo" htmlFor="team-photo-url" className="sm:col-span-2">
            <input
              id="team-photo-url"
              value={draft.photo}
              onChange={(event) => setDraft({ ...draft, photo: event.target.value })}
              className={fieldClassName}
              placeholder="/assets/equipe/…png"
            />
          </Field>
          <div className="flex items-center justify-between rounded-xl border border-brand-line bg-white px-3 py-2.5">
            <div>
              <p className="text-xs font-bold text-ink">Cofondateur·rice</p>
              <p className="text-[11px] text-brand-muted">Affiche un badge sur le portrait</p>
            </div>
            <Toggle
              checked={draft.leadership}
              onChange={(next) => setDraft({ ...draft, leadership: next })}
              label="Marquer comme cofondateur"
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-brand-line bg-white px-3 py-2.5">
            <div>
              <p className="text-xs font-bold text-ink">Publier</p>
              <p className="text-[11px] text-brand-muted">Visible sur la page Équipe</p>
            </div>
            <Toggle
              checked={draft.publie}
              onChange={(next) => setDraft({ ...draft, publie: next })}
              label="Publier le membre"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
