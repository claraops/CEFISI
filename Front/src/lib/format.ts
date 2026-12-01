const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Convertit une date ISO en libellé français lisible. */
export function formatDate(iso: string | undefined): string {
  if (!iso) {
    return '—'
  }

  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date)
}

export function formatShortDate(iso: string | undefined): string {
  if (!iso) {
    return '—'
  }

  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : shortDateFormatter.format(date)
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) {
    return '—'
  }

  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : dateTimeFormatter.format(date)
}

export function formatRelative(iso: string | undefined): string {
  if (!iso) {
    return '—'
  }

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return iso
  }

  const diffMs = Date.now() - date.getTime()
  const minutes = Math.round(diffMs / 60000)

  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${minutes} min`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`

  const days = Math.round(hours / 24)
  if (days < 7) return `il y a ${days} j`

  return formatDate(iso)
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export function fullName(prenom: string, nom: string): string {
  return `${prenom} ${nom}`.trim()
}
