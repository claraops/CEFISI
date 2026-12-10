import { useState } from 'react'
import { ExternalLink, Layers, Pencil, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Field, EmptyState, Modal, Panel, Toggle, fieldClassName, selectClassName, textareaClassName } from '@/components/admin/AdminUI'
import { PublicMediaSelect } from '@/components/admin/PublicMediaSelect'
import { AsyncBoundary } from '@/components/ui/AsyncBoundary'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useAsync } from '@/lib/useAsync'
import { useMutation } from '@/lib/useMutation'
import {
  emptyTrainingForm,
  fromLines,
  resetCatalogCache,
  toForm,
  toLines,
  trainingAdmin,
  type ApiTraining,
  type TrainingForm,
} from '@/lib/trainings'

const accents = ['sky', 'teal', 'amber', 'violet'] as const

const sections = [
  { id: 'essential', label: 'Essentiel' },
  { id: 'content', label: 'Contenu' },
  { id: 'program', label: 'Programme' },
  { id: 'publication', label: 'Publication' },
] as const

const listFields = [
  ['objectives', 'Objectifs'],
  ['targetAudience', 'Public visé'],
  ['prerequisites', 'Prérequis'],
  ['outcomes', 'Débouchés'],
  ['evaluation', 'Évaluation'],
] as const

const blocksToText = (blocks: TrainingForm['blocks']) =>
  blocks.map((b) => `${b.title} :: ${b.description}`).join('\n')

const textToBlocks = (text: string): TrainingForm['blocks'] =>
  fromLines(text).map((line, index) => {
    const [title, ...rest] = line.split('::')
    return { id: `bloc-${index + 1}`, title: title.trim(), description: rest.join('::').trim() }
  })

function Skeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-40 animate-pulse rounded border border-brand-line bg-slate-100" />
      ))}
    </div>
  )
}

export function TrainingsAdmin({ createSignal }: { createSignal?: number }) {
  const state = useAsync(trainingAdmin.list)
  const [editing, setEditing] = useState<ApiTraining | null>(null)
  const [form, setForm] = useState<TrainingForm | null>(null)
  const [toDelete, setToDelete] = useState<ApiTraining | null>(null)
  const [notice, setNotice] = useState('')
  const [section, setSection] = useState<(typeof sections)[number]['id']>('essential')
  const [lastSignal, setLastSignal] = useState(createSignal ?? 0)

  if ((createSignal ?? 0) !== lastSignal) {
    setLastSignal(createSignal ?? 0)
    setEditing(null)
    setSection('essential')
    setForm({ ...emptyTrainingForm })
  }

  const save = useMutation(async () => {
    if (!form) return null
    return editing ? trainingAdmin.update(editing.slug, form) : trainingAdmin.create(form)
  })
  const publish = useMutation((t: ApiTraining) => trainingAdmin.setPublished(t.slug, !t.published))
  const remove = useMutation((t: ApiTraining) => trainingAdmin.remove(t.slug))

  const refresh = (message: string) => {
    resetCatalogCache()
    setNotice(message)
    state.retry()
  }

  const submit = async () => {
    if (!form || !form.title.trim() || !form.level.trim()) return
    const saved = await save.run()
    if (saved) {
      setForm(null)
      refresh(editing ? 'Formation enregistrée.' : 'Formation créée.')
    }
  }

  const set = <K extends keyof TrainingForm>(key: K, value: TrainingForm[K]) =>
    setForm((current) => (current ? { ...current, [key]: value } : current))

  return (
    <Panel>
      {notice ? (
        <p role="status" className="alert alert-info alert-soft mb-3 py-2 text-sm">
          {notice}
        </p>
      ) : null}
      {publish.error || remove.error ? (
        <p role="alert" className="alert alert-error alert-soft mb-3 py-2 text-sm">
          {publish.error ?? remove.error}
        </p>
      ) : null}

      <AsyncBoundary
        state={state}
        skeleton={<Skeleton />}
        errorMessage="Impossible de charger les formations."
        isEmpty={(items) => items.length === 0}
        empty={
          <EmptyState
            icon={<Layers className="size-6" aria-hidden="true" />}
            title="Aucune formation"
            description="Créez votre premier parcours pour alimenter le catalogue public."
            action={
              <Button onClick={() => { setEditing(null); setForm({ ...emptyTrainingForm }) }}>
                Créer une formation
              </Button>
            }
          />
        }
      >
        {(items) => (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((t) => (
              <article key={t.slug} className="flex flex-col gap-2.5 rounded border border-brand-line/80 bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge>{t.levelBadge ?? t.level}</Badge>
                  <span className="text-[11px] text-brand-muted">
                    {t.status === 'OPEN' ? 'Rentrée ouverte' : 'Prochainement'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-ink">{t.shortTitle ?? t.title}</h3>
                <p className="line-clamp-2 text-xs text-brand-muted">{t.tagline}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2">
                  <Toggle
                    checked={t.published}
                    label={t.published ? `Dépublier ${t.title}` : `Publier ${t.title}`}
                    onChange={async () => {
                      if (await publish.run(t)) refresh(t.published ? 'Formation dépubliée.' : 'Formation publiée.')
                    }}
                  />
                  <span className="text-[11px] text-brand-muted">{t.published ? 'Publiée' : 'Brouillon'}</span>
                  {t.featured ? <Star className="size-4 fill-primary text-primary" aria-label="À la une" /> : null}
                  <span className="ml-auto flex gap-1">
                    {t.published ? (
                      <Link to={`/formations/${t.slug}`} aria-label={`Voir ${t.title} sur le site`} className="inline-flex size-9 items-center justify-center rounded border border-brand-line text-brand-muted hover:text-ink">
                        <ExternalLink className="size-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                    <button type="button" aria-label={`Modifier ${t.title}`} onClick={() => { setEditing(t); setSection('essential'); setForm(toForm(t)) }} className="inline-flex size-9 items-center justify-center rounded border border-brand-line text-brand-muted hover:text-ink">
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Supprimer ${t.title}`} onClick={() => setToDelete(t)} className="inline-flex size-9 items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50">
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </AsyncBoundary>

      <Modal
        open={form !== null}
        size="lg"
        title={editing ? 'Modifier la formation' : 'Nouvelle formation'}
        description="Les champs marqués d’une étoile sont obligatoires. Une ligne par élément dans les listes."
        onClose={() => { setForm(null); save.clearError() }}
        footer={
          <>
            {save.error ? <p role="alert" className="mr-auto text-sm text-error">{save.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setForm(null); save.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-primary" onClick={submit} disabled={save.saving || !form?.title.trim() || !form?.level.trim()}>
              {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Enregistrement en cours</> : 'Enregistrer'}
            </button>
          </>
        }
      >
        {form ? (
          <>
            <div role="tablist" className="tabs tabs-border -mt-1 overflow-x-auto">
              {sections.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={section === item.id}
                  className={['tab whitespace-nowrap', section === item.id ? 'tab-active' : ''].join(' ')}
                  onClick={() => setSection(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {section === 'essential' ? (
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Field label="Titre *" htmlFor="t-title" className="sm:col-span-2">
                  <input id="t-title" className={fieldClassName} maxLength={150} value={form.title} onChange={(e) => set('title', e.target.value)} />
                </Field>
                <Field label="Titre court" htmlFor="t-short">
                  <input id="t-short" className={fieldClassName} maxLength={100} value={form.shortTitle} onChange={(e) => set('shortTitle', e.target.value)} />
                </Field>
                <Field label="Adresse (slug)" htmlFor="t-slug" hint={editing ? 'Non modifiable après création.' : 'Générée depuis le titre si vide.'}>
                  <input id="t-slug" className={fieldClassName} maxLength={100} disabled={editing !== null} value={form.slug} onChange={(e) => set('slug', e.target.value)} />
                </Field>
                <Field label="Niveau *" htmlFor="t-level">
                  <input id="t-level" className={fieldClassName} maxLength={50} value={form.level} onChange={(e) => set('level', e.target.value)} />
                </Field>
                <Field label="Pastille de niveau" htmlFor="t-badge">
                  <input id="t-badge" className={fieldClassName} maxLength={80} value={form.levelBadge} onChange={(e) => set('levelBadge', e.target.value)} />
                </Field>
                <Field label="Durée" htmlFor="t-duration">
                  <input id="t-duration" className={fieldClassName} maxLength={255} value={form.duration} onChange={(e) => set('duration', e.target.value)} />
                </Field>
                <Field label="Pastille de durée" htmlFor="t-dbadge">
                  <input id="t-dbadge" className={fieldClassName} maxLength={80} value={form.durationBadge} onChange={(e) => set('durationBadge', e.target.value)} />
                </Field>
                <Field label="Coût" htmlFor="t-price">
                  <input id="t-price" className={fieldClassName} maxLength={100} value={form.price} onChange={(e) => set('price', e.target.value)} />
                </Field>
                <Field label="Certification" htmlFor="t-cert">
                  <input id="t-cert" className={fieldClassName} maxLength={255} value={form.certification} onChange={(e) => set('certification', e.target.value)} />
                </Field>
                <Field label="Financement" htmlFor="t-funding" className="sm:col-span-2">
                  <input id="t-funding" className={fieldClassName} maxLength={2000} value={form.funding} onChange={(e) => set('funding', e.target.value)} />
                </Field>
              </div>
            ) : null}

            {section === 'content' ? (
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Field label="Accroche" htmlFor="t-tagline" className="sm:col-span-2">
                  <input id="t-tagline" className={fieldClassName} maxLength={255} value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
                </Field>
                <Field label="Description" htmlFor="t-desc" className="sm:col-span-2">
                  <textarea id="t-desc" className={textareaClassName} maxLength={5000} value={form.description} onChange={(e) => set('description', e.target.value)} />
                </Field>
                {listFields.map(([key, label]) => (
                  <Field key={key} label={label} htmlFor={`t-${key}`} hint="Une ligne par élément.">
                    <textarea id={`t-${key}`} className={textareaClassName} value={toLines(form[key])} onChange={(e) => set(key, fromLines(e.target.value))} />
                  </Field>
                ))}
              </div>
            ) : null}

            {section === 'program' ? (
              <Field label="Programme" htmlFor="t-blocks" hint="Une ligne par bloc : Titre :: description">
                <textarea id="t-blocks" className={`${textareaClassName} min-h-48`} value={blocksToText(form.blocks)} onChange={(e) => set('blocks', textToBlocks(e.target.value))} />
              </Field>
            ) : null}

            {section === 'publication' ? (
              <div className="grid gap-x-4 sm:grid-cols-2">
                <PublicMediaSelect id="t-brochure" label="Plaquette (PDF public)" kind="pdf" className="sm:col-span-2" value={form.brochure} onChange={(ref) => set('brochure', ref)} />
                <Field label="Couleur de couverture" htmlFor="t-accent" className="sm:col-span-2">
                  <select id="t-accent" className={selectClassName} value={form.coverAccent} onChange={(e) => set('coverAccent', e.target.value as TrainingForm['coverAccent'])}>
                    {accents.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                </Field>
                <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content">
                  <Toggle checked={form.featured} label="À la une" onChange={(v) => set('featured', v)} /> À la une
                </label>
                <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content">
                  <Toggle checked={form.published} label="Publiée" onChange={(v) => set('published', v)} /> Publiée sur le site
                </label>
              </div>
            ) : null}
          </>
        ) : null}
      </Modal>

      <Modal
        open={toDelete !== null}
        title="Supprimer la formation"
        description={toDelete ? `« ${toDelete.title} » sera supprimée définitivement. Impossible si des rentrées y sont rattachées.` : undefined}
        onClose={() => { setToDelete(null); remove.clearError() }}
        footer={
          <>
            {remove.error ? <p role="alert" className="mr-auto text-sm text-error">{remove.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setToDelete(null); remove.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-error" disabled={remove.saving} onClick={async () => {
                if (toDelete && (await remove.run(toDelete)) !== null) {
                  setToDelete(null)
                  refresh('Formation supprimée.')
                }
              }}
            >
              {remove.saving ? 'Suppression en cours' : 'Supprimer'}
            </button>
          </>
        }
      >
        <p className="text-sm text-ink">Cette action est tracée dans l’historique.</p>
      </Modal>
    </Panel>
  )
}

