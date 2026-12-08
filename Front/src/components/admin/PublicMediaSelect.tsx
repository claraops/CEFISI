import { useEffect, useState } from 'react'
import { Field, selectClassName } from '@/components/admin/AdminUI'
import { mediaApi, type ApiMedia } from '@/lib/documents'

/** Choose a media from the library. Only media an admin marked public can be linked to the public site. */
export function PublicMediaSelect({
  id,
  label,
  kind,
  value,
  onChange,
  className,
}: {
  id: string
  label: string
  kind: 'image' | 'pdf'
  value: string
  onChange: (ref: string) => void
  className?: string
}) {
  const [items, setItems] = useState<ApiMedia[] | null>(null)

  useEffect(() => {
    let cancelled = false
    mediaApi.list().then(
      (list) => { if (!cancelled) setItems(list.filter((m) => m.publicAccess && (kind === 'pdf') === (m.type === 'pdf'))) },
      () => { if (!cancelled) setItems([]) },
    )
    return () => { cancelled = true }
  }, [kind])

  return (
    <Field
      label={label}
      htmlFor={id}
      className={className}
      hint={items !== null && items.length === 0 ? 'Aucun média public : marquez un média comme public dans la bibliothèque.' : undefined}
    >
      <select id={id} className={selectClassName} value={value} disabled={items === null} onChange={(e) => onChange(e.target.value)}>
        <option value="">{items === null ? 'Chargement des médias' : 'Aucun'}</option>
        {(items ?? []).map((m) => <option key={m.id} value={`media:${m.id}`}>{m.name}</option>)}
      </select>
    </Field>
  )
}
