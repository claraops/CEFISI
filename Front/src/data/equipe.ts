export type TeamMember = {
  id: string
  name: string
  role: string
  focus: string
  bio: string
  expertise: string[]
}

export const teamIntro =
  'Des enseignants et professionnels du numérique accompagnent chaque promotion. Leur expérience de terrain nourrit une pédagogie concrète, exigeante et tournée vers l’emploi.'

export const teamMembers: TeamMember[] = [
  {
    id: 'christophe-gnaho',
    name: 'Christophe Gnaho',
    role: 'Responsable pédagogique',
    focus: 'Systèmes d’information et management',
    bio: 'Il pilote la conception des parcours et veille à l’articulation entre les besoins des entreprises et les compétences enseignées.',
    expertise: ['MOA', 'Gestion de projet', 'SI'],
  },
  {
    id: 'yassir-kazar',
    name: 'Yassir Kazar',
    role: 'Formateur développement',
    focus: 'Architecture logicielle et Java',
    bio: 'Il accompagne les participants dans la conception et le développement d’applications d’entreprise, avec une exigence forte sur la qualité du code.',
    expertise: ['Java', 'Architecture', 'Agilité'],
  },
  {
    id: 'richard-francois',
    name: 'Richard François',
    role: 'Formateur gestion de projet',
    focus: 'Pilotage et transformation',
    bio: 'Il transmet les méthodes de cadrage, de pilotage et de conduite du changement issues de son expérience en entreprise.',
    expertise: ['Pilotage', 'Cadrage', 'Changement'],
  },
  {
    id: 'romain-barcelo',
    name: 'Romain Barcelo',
    role: 'Formateur No Code',
    focus: 'Applications métier et automatisation',
    bio: 'Il forme les participants à concevoir et livrer rapidement des applications métier avec les outils No Code.',
    expertise: ['No Code', 'Automatisation', 'Produit'],
  },
]

export const teamCommitments = [
  'Des intervenants issus du monde de l’entreprise',
  'Un accompagnement individualisé tout au long du parcours',
  'Une pédagogie par projets, au plus près des besoins du terrain',
]
