import { teamPhotos, type TeamPhotoId } from '@/config/assets'

export type TeamMember = {
  id: TeamPhotoId
  name: string
  role: string
  focus: string
  bio: string
  expertise: string[]
  photo: string
  leadership?: boolean
}

export const teamIntro =
  'Des professionnels des systèmes d’information et de la formation, qui collaborent depuis des années et partagent la même exigence : l’humain et le professionnalisme.'

export const teamMembers: TeamMember[] = [
  {
    id: 'manon-oubekkou',
    name: 'Manon Oubekkou',
    role: 'Cofondatrice · Directrice',
    focus: 'Stratégie, qualité et développement des parcours',
    bio: 'Titulaire d’un master MIAGE, elle a dirigé pendant cinq ans les études du master MIAGE de Paris Descartes, puis une école privée où elle pilotait plus de trente formations. Elle met neuf ans d’expérience en projets informatiques au service de la qualité des parcours CEFISI.',
    expertise: ['Pilotage', 'Qualité', 'Ingénierie de formation'],
    photo: teamPhotos['manon-oubekkou'],
    leadership: true,
  },
  {
    id: 'michel-plasse',
    name: 'Michel Plasse',
    role: 'Cofondateur · Formateur et coach',
    focus: 'Reconversion, pédagogie et accompagnement',
    bio: 'Formateur et coach, il a accompagné des centaines de personnes dans leur reconversion vers l’informatique d’entreprise. Titulaire d’un master en mathématiques et d’un mastère en génie logiciel, il enseigne en écoles d’ingénieurs et à l’université.',
    expertise: ['Coaching', 'Génie logiciel', 'Pédagogie'],
    photo: teamPhotos['michel-plasse'],
    leadership: true,
  },
  {
    id: 'christophe-gnaho',
    name: 'Christophe Gnaho',
    role: 'Responsable pédagogique',
    focus: 'Systèmes d’information et management',
    bio: 'Enseignant-chercheur à l’université Paris Descartes, il a codirigé puis dirigé le master MIAGE pendant sept ans. Il a notamment mis en place le C2I métiers de l’ingénieur et la plateforme orthodidacte, et fondé une start-up qu’il a dirigée pendant huit ans.',
    expertise: ['MOA', 'Gestion de projet', 'SI'],
    photo: teamPhotos['christophe-gnaho'],
  },
  {
    id: 'yassir-kazar',
    name: 'Yassir Kazar',
    role: 'Formateur sécurité',
    focus: 'Cybersécurité et entrepreneurial',
    bio: 'PDG et cofondateur de Yogosha, plateforme de détection de failles de sécurité, il dispose de plus de dix ans d’expérience en sécurité, décisionnel et développement. Il intervient dans des conférences internationales et a obtenu plusieurs prix et certifications.',
    expertise: ['Cybersécurité', 'Décisionnel', 'Entrepreneuriat'],
    photo: teamPhotos['yassir-kazar'],
  },
  {
    id: 'richard-francois',
    name: 'Richard François',
    role: 'Formateur architecture logicielle',
    focus: 'Architecture, Java EE et performance',
    bio: 'Architecte logiciel, titulaire d’un master MIAGE et du titre concepteur-architecte du CNAM, il mène depuis plus de dix-sept ans des projets d’architecture et de développement, notamment en Java EE. Il s’intéresse particulièrement aux problématiques de performance et de sécurité.',
    expertise: ['Architecture', 'Java EE', 'Performance'],
    photo: teamPhotos['richard-francois'],
  },
  {
    id: 'romain-barcelo',
    name: 'Romain Barcelo',
    role: 'Formateur No Code',
    focus: 'Management et conduite du changement',
    bio: 'Business unit director en charge des activités d’ingénierie IT pour une grande entreprise de services française, il dispose d’une solide expérience du management et de la conduite du changement organisationnel. Il enseigne depuis plusieurs années en écoles d’ingénieurs et à l’université.',
    expertise: ['No Code', 'Management', 'Changement'],
    photo: teamPhotos['romain-barcelo'],
  },
  {
    id: 'jean-francois-bonnet',
    name: 'Jean-François Bonnet',
    role: 'Formateur innovation',
    focus: 'Intelligence artificielle et technologies',
    bio: 'Il accompagne depuis plus de vingt ans l’innovation dans les technologies et les usages. Docteur en intelligence artificielle et ingénieur en électronique, il a lancé en 2006 Innolam, un réseau de start-up innovantes qu’il codirige, et dirige la société de conseil So-Innov.',
    expertise: ['IA', 'Innovation', 'Électronique'],
    photo: teamPhotos['jean-francois-bonnet'],
  },
]

export const teamCommitments = [
  'Des intervenants issus du monde de l’entreprise',
  'Un accompagnement individualisé tout au long du parcours',
  'Une pédagogie par projets, au plus près des besoins du terrain',
]
