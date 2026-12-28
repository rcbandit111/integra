import { apiRequest } from './client'
import type {
  ApiKey,
  ApiKeyPayload,
  Client,
  ClientPayload,
  Lead,
  LeadPayload,
  Onboarding,
  OnboardingPayload,
  ListParams,
  Note,
  NoteListParams,
  NotePayload,
  NoteStatus,
  PageResponse,
  Task,
  TaskListParams,
  TaskPayload,
  TaskStatus,
  PartnershipRequest,
  PartnershipRequestPayload,
  SalesRequest,
  SalesRequestPayload,
  Signup,
  SignupPayload,
} from './types'

function listQuery(params: ListParams = {}): string {
  const search = new URLSearchParams()
  if (params.name) {
    search.set('name', params.name)
  }
  if (params.createdAt) {
    search.set('created_at', params.createdAt)
  }
  if (params.offset != null) {
    search.set('offset', String(params.offset))
  }
  if (params.limit != null) {
    search.set('limit', String(params.limit))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

function noteListQuery(params: NoteListParams = {}): string {
  const search = new URLSearchParams(listQuery(params).replace(/^\?/, ''))
  if (params.resourceType) {
    search.set('resource_type', params.resourceType)
  }
  if (params.resourceId != null) {
    search.set('resource_id', String(params.resourceId))
  }
  if (params.status) {
    search.set('status', params.status)
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

function taskListQuery(params: TaskListParams = {}): string {
  const search = new URLSearchParams(listQuery(params).replace(/^\?/, ''))
  if (params.resourceType) {
    search.set('resource_type', params.resourceType)
  }
  if (params.resourceId != null) {
    search.set('resource_id', String(params.resourceId))
  }
  if (params.status) {
    search.set('status', params.status)
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

export const signupsApi = {
  list: (params?: ListParams) =>
    apiRequest<PageResponse<Signup>>(`/web/signups${listQuery(params)}`),
  get: (id: number) => apiRequest<Signup>(`/web/signups/${id}`),
  create: (payload: SignupPayload) =>
    apiRequest<Signup>('/web/signups', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: SignupPayload) =>
    apiRequest<Signup>(`/web/signups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/web/signups/${id}`, { method: 'DELETE' }),
}

export const leadsApi = {
  list: (params?: ListParams) =>
    apiRequest<PageResponse<Lead>>(`/web/leads${listQuery(params)}`),
  get: (id: number) => apiRequest<Lead>(`/web/leads/${id}`),
  create: (payload: LeadPayload) =>
    apiRequest<Lead>('/web/leads', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: LeadPayload) =>
    apiRequest<Lead>(`/web/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/web/leads/${id}`, { method: 'DELETE' }),
}

export const clientsApi = {
  list: (params?: ListParams) =>
    apiRequest<PageResponse<Client>>(`/web/clients${listQuery(params)}`),
  get: (id: number) => apiRequest<Client>(`/web/clients/${id}`),
  create: (payload: ClientPayload) =>
    apiRequest<Client>('/web/clients', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: ClientPayload) =>
    apiRequest<Client>(`/web/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/web/clients/${id}`, { method: 'DELETE' }),
}

export const onboardingsApi = {
  list: (params?: ListParams) =>
    apiRequest<PageResponse<Onboarding>>(`/web/onboardings${listQuery(params)}`),
  get: (id: number) => apiRequest<Onboarding>(`/web/onboardings/${id}`),
  create: (payload: OnboardingPayload) =>
    apiRequest<Onboarding>('/web/onboardings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: OnboardingPayload) =>
    apiRequest<Onboarding>(`/web/onboardings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/web/onboardings/${id}`, { method: 'DELETE' }),
}

export const salesRequestsApi = {
  list: (params?: ListParams) =>
    apiRequest<PageResponse<SalesRequest>>(`/web/sales-requests${listQuery(params)}`),
  get: (id: number) => apiRequest<SalesRequest>(`/web/sales-requests/${id}`),
  create: (payload: SalesRequestPayload) =>
    apiRequest<SalesRequest>('/web/sales-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: SalesRequestPayload) =>
    apiRequest<SalesRequest>(`/web/sales-requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/web/sales-requests/${id}`, { method: 'DELETE' }),
}

export const partnershipRequestsApi = {
  list: (params?: ListParams) =>
    apiRequest<PageResponse<PartnershipRequest>>(
      `/web/partnership-requests${listQuery(params)}`,
    ),
  get: (id: number) =>
    apiRequest<PartnershipRequest>(`/web/partnership-requests/${id}`),
  create: (payload: PartnershipRequestPayload) =>
    apiRequest<PartnershipRequest>('/web/partnership-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: PartnershipRequestPayload) =>
    apiRequest<PartnershipRequest>(`/web/partnership-requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/web/partnership-requests/${id}`, { method: 'DELETE' }),
}

export const apiKeysApi = {
  list: (params?: ListParams) =>
    apiRequest<PageResponse<ApiKey>>(`/web/api-keys${listQuery(params)}`),
  get: (id: number) => apiRequest<ApiKey>(`/web/api-keys/${id}`),
  create: (payload: ApiKeyPayload) =>
    apiRequest<ApiKey>('/web/api-keys', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: ApiKeyPayload) =>
    apiRequest<ApiKey>(`/web/api-keys/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/web/api-keys/${id}`, { method: 'DELETE' }),
}

export const notesApi = {
  list: (params?: NoteListParams) =>
    apiRequest<PageResponse<Note>>(`/web/notes${noteListQuery(params)}`),
  create: (payload: NotePayload) =>
    apiRequest<Note>('/web/notes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  setStatus: (id: number, status: NoteStatus) =>
    apiRequest<Note>(`/web/notes/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
}

export const tasksApi = {
  list: (params?: TaskListParams) =>
    apiRequest<PageResponse<Task>>(`/web/tasks${taskListQuery(params)}`),
  create: (payload: TaskPayload) =>
    apiRequest<Task>('/web/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  setStatus: (id: number, status: TaskStatus) =>
    apiRequest<Task>(`/web/tasks/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
}
