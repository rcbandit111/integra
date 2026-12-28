export type PageResponse<T> = {
  items: T[]
  total: number
  offset: number
  limit: number
}

export type ListParams = {
  name?: string
  createdAt?: string
  offset?: number
  limit?: number
}

export type NoteResourceType =
  | 'signup'
  | 'lead'
  | 'client'
  | 'onboarding'
  | 'sales-request'
  | 'partnership-request'
  | 'api-key'

export type NoteStatus = 'Active' | 'Archived'

export type Note = {
  id: number
  name: string
  content: string
  createdAt: string
  updatedAt: string
  createdBy: string
  resourceType: NoteResourceType | null
  resourceId: number | null
  status: NoteStatus
}

export type NotePayload = {
  name: string
  content: string
  createdBy?: string
  resourceType: NoteResourceType
  resourceId: number
}

export type NoteListParams = ListParams & {
  resourceType?: NoteResourceType
  resourceId?: number
  status?: NoteStatus
}

export type TaskStatus = 'Active' | 'Archived'

export type Task = {
  id: number
  name: string
  content: string
  createdAt: string
  updatedAt: string
  createdBy: string
  resourceType: NoteResourceType | null
  resourceId: number | null
  status: TaskStatus
}

export type TaskPayload = {
  name: string
  content: string
  createdBy?: string
  resourceType: NoteResourceType
  resourceId: number
}

export type TaskListParams = ListParams & {
  resourceType?: NoteResourceType
  resourceId?: number
  status?: TaskStatus
}

export type Signup = {
  id: number
  email: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string | null
  industry: string | null
  country: string | null
  createdAt: string
}

export type SignupPayload = {
  email: string
  password?: string
  confirmPassword?: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string
  industry: string
  country: string
}

export type Lead = {
  id: number
  email: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string | null
  industry: string | null
  country: string | null
  createdAt: string
}

export type LeadPayload = {
  email: string
  password?: string
  confirmPassword?: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string
  industry: string
  country: string
}

export type Client = {
  id: number
  email: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string | null
  industry: string | null
  country: string | null
  createdAt: string
}

export type ClientPayload = {
  email: string
  password?: string
  confirmPassword?: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string
  industry: string
  country: string
}

export type Onboarding = {
  id: number
  email: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string | null
  industry: string | null
  country: string | null
  createdAt: string
}

export type OnboardingPayload = {
  email: string
  password?: string
  confirmPassword?: string
  firstName: string
  lastName: string
  company: string
  registrationNumber: string
  industry: string
  country: string
}

export type SalesRequest = {
  id: number
  firstName: string
  lastName: string
  phone: string | null
  email: string
  companyName: string
  country: string | null
  projectedMonthlyVolume: string | null
  industry: string | null
  companyWebsite: string | null
  isEcommercePlatform: string | null
  businessDescription: string | null
  createdAt: string
}

export type SalesRequestPayload = {
  firstName: string
  lastName: string
  phone: string
  email: string
  companyName: string
  country: string
  projectedMonthlyVolume: string
  industry: string
  companyWebsite: string
  isEcommercePlatform: string
  businessDescription: string
}

export type PartnershipRequest = {
  id: number
  partnerType: string
  websiteUrl: string | null
  firstName: string
  lastName: string
  phone: string | null
  email: string
  companyName: string
  country: string | null
  message: string | null
  createdAt: string
}

export type PartnershipRequestPayload = {
  partnerType: string
  websiteUrl: string
  firstName: string
  lastName: string
  phone: string
  email: string
  companyName: string
  country: string
  message: string
}

export type ApiKey = {
  id: number
  name: string
  apiKey: string
  expireDate: string | null
  createdAt: string
  updatedAt: string
  createdBy: string
}

export type ApiKeyPayload = {
  name: string
  apiKey: string
  expireDate: string
  createdBy: string
}
