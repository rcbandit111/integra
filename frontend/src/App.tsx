import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ApiKeyDetailPage } from './pages/ApiKeyDetailPage'
import { ApiKeyEditPage } from './pages/ApiKeyEditPage'
import { ApiKeyNewPage } from './pages/ApiKeyNewPage'
import { ApiKeysPage } from './pages/ApiKeysPage'
import { HelpCenterPage } from './pages/HelpCenterPage'
import { HomePage } from './pages/HomePage'
import { ClientDetailPage } from './pages/ClientDetailPage'
import { ClientEditPage } from './pages/ClientEditPage'
import { ClientNewPage } from './pages/ClientNewPage'
import { ClientsPage } from './pages/ClientsPage'
import { OnboardingDetailPage } from './pages/OnboardingDetailPage'
import { OnboardingEditPage } from './pages/OnboardingEditPage'
import { OnboardingNewPage } from './pages/OnboardingNewPage'
import { OnboardingsPage } from './pages/OnboardingsPage'
import { LeadDetailPage } from './pages/LeadDetailPage'
import { LeadEditPage } from './pages/LeadEditPage'
import { LeadNewPage } from './pages/LeadNewPage'
import { LeadsPage } from './pages/LeadsPage'
import { PartnershipRequestDetailPage } from './pages/PartnershipRequestDetailPage'
import { PartnershipRequestEditPage } from './pages/PartnershipRequestEditPage'
import { PartnershipRequestNewPage } from './pages/PartnershipRequestNewPage'
import { PartnershipRequestsPage } from './pages/PartnershipRequestsPage'
import { SalesRequestDetailPage } from './pages/SalesRequestDetailPage'
import { SalesRequestEditPage } from './pages/SalesRequestEditPage'
import { SalesRequestNewPage } from './pages/SalesRequestNewPage'
import { SalesRequestsPage } from './pages/SalesRequestsPage'
import { SignupDetailPage } from './pages/SignupDetailPage'
import { SignupEditPage } from './pages/SignupEditPage'
import { SignupNewPage } from './pages/SignupNewPage'
import { SignupsPage } from './pages/SignupsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="signups" element={<SignupsPage />} />
        <Route path="signups/new" element={<SignupNewPage />} />
        <Route path="signups/:id/edit" element={<SignupEditPage />} />
        <Route path="signups/:id" element={<SignupDetailPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="leads/new" element={<LeadNewPage />} />
        <Route path="leads/:id/edit" element={<LeadEditPage />} />
        <Route path="leads/:id" element={<LeadDetailPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="clients/new" element={<ClientNewPage />} />
        <Route path="clients/:id/edit" element={<ClientEditPage />} />
        <Route path="clients/:id" element={<ClientDetailPage />} />
        <Route path="onboardings" element={<OnboardingsPage />} />
        <Route path="onboardings/new" element={<OnboardingNewPage />} />
        <Route path="onboardings/:id/edit" element={<OnboardingEditPage />} />
        <Route path="onboardings/:id" element={<OnboardingDetailPage />} />
        <Route path="sales-requests" element={<SalesRequestsPage />} />
        <Route path="sales-requests/new" element={<SalesRequestNewPage />} />
        <Route path="sales-requests/:id/edit" element={<SalesRequestEditPage />} />
        <Route path="sales-requests/:id" element={<SalesRequestDetailPage />} />
        <Route path="partnership-requests" element={<PartnershipRequestsPage />} />
        <Route path="partnership-requests/new" element={<PartnershipRequestNewPage />} />
        <Route
          path="partnership-requests/:id/edit"
          element={<PartnershipRequestEditPage />}
        />
        <Route
          path="partnership-requests/:id"
          element={<PartnershipRequestDetailPage />}
        />
        <Route path="api-keys" element={<ApiKeysPage />} />
        <Route path="api-keys/new" element={<ApiKeyNewPage />} />
        <Route path="api-keys/:id/edit" element={<ApiKeyEditPage />} />
        <Route path="api-keys/:id" element={<ApiKeyDetailPage />} />
        <Route path="help" element={<HelpCenterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
