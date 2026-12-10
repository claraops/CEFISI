import { api } from '@/lib/api'

export type BackRole = 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER' | 'STUDENT'

export const roleOptions: Array<{ value: BackRole; label: string }> = [
  { value: 'SUPER_ADMIN', label: 'Super administrateur' },
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'TEACHER', label: 'Enseignant' },
  { value: 'STUDENT', label: 'Étudiant' },
]

export const roleLabel = (role: string) => roleOptions.find((r) => r.value === role)?.label ?? role

export type ApiUserAdmin = {
  id: number
  username: string
  firstName: string
  lastName: string
  email: string
  role: BackRole
  active: boolean
  phone: string | null
  position: string | null
  createdAt: string
  lastLoginAt: string | null
  blocked: boolean
}

export type UserPage = {
  content: ApiUserAdmin[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type ApiEnrollment = {
  sessionId: number
  trainingId: number
  trainingTitle: string
  startDate: string
  enrolledOn: string
  status: string
}

export type UserForm = {
  username: string
  firstName: string
  lastName: string
  email: string
  role: BackRole
  phone: string
  position: string
  active: boolean
}

export const emptyUserForm: UserForm = {
  username: '',
  firstName: '',
  lastName: '',
  email: '',
  role: 'STUDENT',
  phone: '',
  position: '',
  active: true,
}

export const toUserForm = (u: ApiUserAdmin): UserForm => ({
  username: u.username,
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  role: u.role,
  phone: u.phone ?? '',
  position: u.position ?? '',
  active: u.active,
})

export type MyProfile = {
  user: ApiUserAdmin
  enrollments: ApiEnrollment[]
  taughtTrainings: Array<{ id: number; slug: string; title: string }>
}

export const usersApi = {
  myProfile: () => api.get<MyProfile>('/me/profile'),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/me/password', { currentPassword, newPassword }),
  list: (role: string | null, q: string, page: number, blocked: boolean) => {
    const params = new URLSearchParams({ page: String(page), size: '20' })
    if (role) params.set('role', role)
    if (blocked) params.set('blocked', 'true')
    if (q.trim()) params.set('q', q.trim())
    return api.get<UserPage>(`/admin/users?${params}`)
  },
  create: (f: UserForm) => api.post<ApiUserAdmin>('/admin/users', f),
  update: (id: number, f: UserForm) => api.put<ApiUserAdmin>(`/admin/users/${id}`, f),
  unlock: (id: number) => api.post(`/admin/users/${id}/unlock`),
  enrollmentsOf: (id: number) => api.get<ApiEnrollment[]>(`/admin/users/${id}/enrollments`),
  enroll: (userId: number, sessionId: number) => api.post('/admin/enrollments', { userId, sessionId }),
  withdraw: (userId: number, sessionId: number) => api.delete(`/admin/enrollments/${userId}/${sessionId}`),
  updateProfile: (p: { firstName: string; lastName: string; phone: string; position: string }) =>
    api.patch<ApiUserAdmin>('/me', p),
}
