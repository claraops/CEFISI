import { beforeEach, describe, expect, it } from 'vitest'
import { dataStore } from '@/lib/db/store'
import { createSeedDatabase, DEMO_PASSWORD } from '@/lib/db/seed'

beforeEach(() => {
  dataStore.reset()
})

describe('magasin de données du back-office', () => {
  it('initialise des données de démonstration cohérentes', () => {
    const database = dataStore.getSnapshot()

    expect(database.utilisateurs).toHaveLength(8)
    expect(database.formations).toHaveLength(4)
    expect(database.equipe).toHaveLength(7)
    expect(database.documents.length).toBeGreaterThan(0)
    expect(database.messages.length).toBeGreaterThan(0)

    demoRoles()
    expect(database.utilisateurs.every((compte) => compte.motDePasse === DEMO_PASSWORD)).toBe(true)
  })

  it('crée et met à jour un message du formulaire de contact', () => {
    const message = dataStore.addMessage({
      nom: 'Test Utilisateur',
      email: 'test@example.com',
      sujet: 'Demande d’information',
      message: 'Bonjour, je souhaite en savoir plus.',
    })

    expect(message.statut).toBe('nouveau')
    expect(dataStore.getSnapshot().messages[0]?.id).toBe(message.id)

    dataStore.updateMessage(message.id, { statut: 'lu', reponse: 'Merci pour votre message.' })
    const updated = dataStore
      .getSnapshot()
      .messages.find((item) => item.id === message.id)

    expect(updated?.statut).toBe('lu')
    expect(updated?.reponse).toBe('Merci pour votre message.')

    dataStore.deleteMessage(message.id)
    expect(dataStore.getSnapshot().messages.some((item) => item.id === message.id)).toBe(false)
  })

  it('gère le cycle de vie d’un document et ses téléchargements', () => {
    const document = dataStore.addDocument({
      titre: 'Document de test',
      description: 'Ressource temporaire',
      categorie: 'pedagogique',
      fichier: 'test.pdf',
      taille: '12 Ko',
      type: 'pdf',
      url: '/assets/documents/test.pdf',
      visibilite: ['admin', 'etudiant'],
      publie: true,
      auteurId: 'user-admin',
    })

    expect(document.telechargements).toBe(0)
    dataStore.incrementDocumentDownload(document.id)
    dataStore.incrementDocumentDownload(document.id)
    expect(
      dataStore.getSnapshot().documents.find((item) => item.id === document.id)?.telechargements,
    ).toBe(2)

    dataStore.updateDocument(document.id, { publie: false })
    expect(
      dataStore.getSnapshot().documents.find((item) => item.id === document.id)?.publie,
    ).toBe(false)

    dataStore.deleteDocument(document.id)
    expect(dataStore.getSnapshot().documents.some((item) => item.id === document.id)).toBe(false)
  })

  it('crée, modifie et supprime un compte', () => {
    const compte = dataStore.addUtilisateur({
      prenom: 'Nouveau',
      nom: 'Compte',
      email: 'nouveau@cefisi.com',
      motDePasse: DEMO_PASSWORD,
      role: 'etudiant',
      statut: 'actif',
    })

    expect(compte.id).toMatch(/^user-/)

    dataStore.updateUtilisateur(compte.id, { role: 'enseignant', statut: 'inactif' })
    const updated = dataStore
      .getSnapshot()
      .utilisateurs.find((item) => item.id === compte.id)

    expect(updated?.role).toBe('enseignant')
    expect(updated?.statut).toBe('inactif')

    dataStore.deleteUtilisateur(compte.id)
    expect(dataStore.getSnapshot().utilisateurs.some((item) => item.id === compte.id)).toBe(false)
  })

  it('gère les rentrées, l’équipe, les médias et le journal', () => {
    const session = dataStore.addSession({
      formationSlug: 'cda',
      date: '2027-03-01',
      label: 'Rentrée de mars',
      mode: 'Hybride',
      places: 18,
      inscrits: 0,
      statut: 'ouverte',
      published: true,
    })

    dataStore.updateSession(session.id, { inscrits: 4 })
    expect(
      dataStore.getSnapshot().sessions.find((item) => item.id === session.id)?.inscrits,
    ).toBe(4)

    const membre = dataStore.addMembre({
      name: 'Intervenant Test',
      role: 'Formateur',
      focus: 'Tests',
      bio: 'Bio de test',
      expertise: ['Qualité'],
      photo: '/assets/equipe/michel-plasse.png',
      ordre: 8,
      publie: true,
    })
    expect(dataStore.getSnapshot().equipe).toHaveLength(8)

    dataStore.updateMembre(membre.id, { publie: false })
    expect(
      dataStore.getSnapshot().equipe.find((item) => item.id === membre.id)?.publie,
    ).toBe(false)
    dataStore.deleteMembre(membre.id)

    const media = dataStore.addMedia({
      nom: 'Image test',
      url: '/assets/equipe/michel-plasse.png',
      type: 'image',
      categorie: 'Équipe',
      taille: '20 Ko',
    })
    dataStore.deleteMedia(media.id)
    expect(dataStore.getSnapshot().medias.some((item) => item.id === media.id)).toBe(false)

    const journalLength = dataStore.getSnapshot().journal.length
    dataStore.addJournal({
      type: 'systeme',
      action: 'Action de test',
      cible: 'Tests unitaires',
      acteurNom: 'Vitest',
      statut: 'succes',
    })
    expect(dataStore.getSnapshot().journal[0]?.action).toBe('Action de test')
    expect(dataStore.getSnapshot().journal.length).toBe(journalLength + 1)

    dataStore.clearJournal()
    expect(dataStore.getSnapshot().journal).toHaveLength(0)
  })

  it('réinitialise les données de démonstration', () => {
    dataStore.addMessage({
      nom: 'Temporaire',
      email: 'temp@example.com',
      sujet: 'Test',
      message: 'Message temporaire',
    })

    dataStore.reset()
    expect(dataStore.getSnapshot()).toEqual(createSeedDatabase())
  })

  it('modifie les droits d’un rôle et verrouille le super admin', () => {
    expect(dataStore.getSnapshot().droits.etudiant).toContain('DOCUMENTS:T')

    const done = dataStore.setRolePermissions('etudiant', ['PAGES:V'], 'Test')
    expect(done).toBe(true)
    expect(dataStore.getSnapshot().droits.etudiant).toEqual(['PAGES:V'])
    expect(dataStore.getSnapshot().journal[0]?.action).toBe('Droits modifiés')

    const before = dataStore.getSnapshot().droits.super_admin
    expect(dataStore.setRolePermissions('super_admin', [], 'Test')).toBe(false)
    expect(dataStore.getSnapshot().droits.super_admin).toEqual(before)
  })
})

function demoRoles() {
  const roles = new Set(dataStore.getSnapshot().utilisateurs.map((compte) => compte.role))
  expect(roles).toEqual(new Set(['super_admin', 'admin', 'enseignant', 'etudiant']))
}
