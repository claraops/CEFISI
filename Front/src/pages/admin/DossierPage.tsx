import { useEffect, useState } from 'react'
import { Download, FileText, FolderOpen, FolderPlus } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AdminPageHeader, EmptyState, Field, Modal, Panel, fieldClassName } from '@/components/admin/AdminUI'
import { ApiError } from '@/lib/api'
import { categoryLabel, documentsApi, formatFileSize, type ApiDocument, type FolderContent } from '@/lib/documents'
import { formatDate } from '@/lib/format'
import { useMutation } from '@/lib/useMutation'

export function DossierPage() {
  const { id } = useParams()
  const folderId = Number(id)
  const [content, setContent] = useState<FolderContent | null>(null)
  const [problem, setProblem] = useState<'notfound' | 'error' | null>(null)
  const [reload, setReload] = useState(0)
  const [name, setName] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<number | null>(null)
  const create = useMutation(() => documentsApi.createFolder(name?.trim() ?? '', content?.folder.trainingId ?? 0, folderId))
  const download = useMutation(async (d: ApiDocument) => {
    setDownloading(d.id)
    try {
      await documentsApi.download(d)
    } finally {
      setDownloading(null)
    }
  })

  useEffect(() => {
    let cancelled = false
    setContent(null)
    setProblem(null)
    documentsApi.folder(folderId).then(
      (result) => { if (!cancelled) setContent(result) },
      (e) => { if (!cancelled) setProblem(e instanceof ApiError && e.status === 404 ? 'notfound' : 'error') },
    )
    return () => { cancelled = true }
  }, [folderId, reload])

  if (problem) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader title={problem === 'notfound' ? 'Dossier introuvable' : 'Dossier indisponible'} />
        <div role="alert" className="alert alert-error alert-soft">
          <span>{problem === 'notfound' ? 'Ce dossier n’existe pas ou a été supprimé.' : 'Impossible de charger ce dossier.'}</span>
          {problem === 'error' ? <button type="button" className="btn btn-sm" onClick={() => setReload((n) => n + 1)}>Réessayer</button> : null}
          <Link to="/intranet/dossiers" className="btn btn-sm">Retour à mes dossiers</Link>
        </div>
      </div>
    )
  }

  if (content === null) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Chargement du dossier">
        <div className="skeleton h-8 w-64" /><div className="skeleton h-40" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Fil d’Ariane" className="breadcrumbs text-sm">
        <ul>
          <li><Link to="/intranet/dossiers">Mes dossiers</Link></li>
          {content.path.map((f, i) => (
            <li key={f.id}>{i === content.path.length - 1 ? <span aria-current="page">{f.name}</span> : <Link to={`/intranet/dossiers/${f.id}`}>{f.name}</Link>}</li>
          ))}
        </ul>
      </nav>

      <AdminPageHeader
        title={content.folder.name}
        description={content.folder.trainingTitle}
        actions={
          content.canManage ? (
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setName('')}><FolderPlus className="size-4" aria-hidden="true" />Sous-dossier</button>
              <Link to="/intranet/documents" className="btn btn-primary btn-sm">Ajouter un document</Link>
            </div>
          ) : undefined
        }
      />

      {download.error ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{download.error}</p> : null}

      {content.children.length > 0 ? (
        <Panel title="Sous-dossiers">
          <ul className="menu w-full gap-1 p-0">
            {content.children.map((f) => (
              <li key={f.id}><Link to={`/intranet/dossiers/${f.id}`}><FolderOpen className="size-4" aria-hidden="true" />{f.name}</Link></li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <Panel title="Documents">
        {content.documents.length === 0 ? (
          <EmptyState icon={<FileText className="size-6" aria-hidden="true" />} title="Aucun document dans ce dossier" description="Les documents publiés pour votre rôle apparaîtront ici." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead><tr><th>Document</th><th>Type</th><th className="hidden sm:table-cell">Ajouté par</th><th className="hidden md:table-cell">Date</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {content.documents.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <p className="font-medium">{d.title}</p>
                      <p className="text-xs opacity-70">{categoryLabel(d.category)} · {formatFileSize(d.fileSize)}</p>
                    </td>
                    <td><span className="badge badge-outline badge-sm uppercase">{d.type}</span></td>
                    <td className="hidden text-xs sm:table-cell">{d.authorName ?? ''}</td>
                    <td className="hidden text-xs md:table-cell">{formatDate(d.uploadedAt)}</td>
                    <td className="text-right">
                      <button type="button" className="btn btn-ghost btn-sm" disabled={downloading !== null} onClick={() => download.run(d)}>
                        {downloading === d.id ? <span className="loading loading-spinner loading-xs" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
                        Télécharger
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal
        open={name !== null}
        title="Nouveau sous-dossier"
        onClose={() => { setName(null); create.clearError() }}
        footer={
          <>
            {create.error ? <p role="alert" className="mr-auto text-sm text-error">{create.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => setName(null)}>Annuler</button>
            <button type="button" className="btn btn-primary" disabled={create.saving || (name ?? '').trim() === ''} onClick={async () => { if (await create.run()) { setName(null); setReload((n) => n + 1) } }}>
              {create.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Création en cours</> : 'Créer'}
            </button>
          </>
        }
      >
        <Field label="Nom *" htmlFor="sf-name"><input id="sf-name" className={fieldClassName} maxLength={150} value={name ?? ''} onChange={(e) => setName(e.target.value)} /></Field>
      </Modal>
    </div>
  )
}
