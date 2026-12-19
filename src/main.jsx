import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

const DEV_MODE = import.meta.env.DEV;

function ClientRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
  if (!DEV_MODE && !user) return <Navigate to="/login" replace />
  return children
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
  if (!DEV_MODE && !user?.isAdmin && user?.role !== 'admin') return <Navigate to="/admin/login" replace />
  return children
}
import './index.css'
import './i18n'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Services from './pages/Services.jsx'
import Portfolio from './pages/Portfolio.jsx'
import Contact from './pages/Contact.jsx'
import About from './pages/About.jsx'
import Dashboard from './pages/Dashboard.jsx'
import NewProject from './pages/NewProject.jsx'
import ProjectDetail from './pages/ProjectDetail.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminPortfolio from './pages/AdminPortfolio.jsx'
import ClientQuotes from './pages/ClientQuotes.jsx'
import ClientInvoices from './pages/ClientInvoices.jsx'
import ClientPayments from './pages/ClientPayments.jsx'
import ClientTasks from './pages/ClientTasks.jsx'
import ClientProfile from './pages/ClientProfile.jsx'
import ClientContracts from './pages/ClientContracts.jsx'
import ClientDocuments from './pages/ClientDocuments.jsx'
import ClientDeliverables from './pages/ClientDeliverables.jsx'
import PartnerApplication from './pages/PartnerApplication.jsx'
import ClientCollaboration from './pages/ClientCollaboration.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/services" element={<Services />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/dashboard" element={<ClientRoute><Dashboard /></ClientRoute>} />
          <Route path="/dashboard/projects/new" element={<ClientRoute><NewProject /></ClientRoute>} />
          <Route path="/dashboard/projects/:id" element={<ClientRoute><ProjectDetail /></ClientRoute>} />
          <Route path="/dashboard/quotes" element={<ClientRoute><ClientQuotes /></ClientRoute>} />
          <Route path="/dashboard/invoices" element={<ClientRoute><ClientInvoices /></ClientRoute>} />
          <Route path="/dashboard/payments" element={<ClientRoute><ClientPayments /></ClientRoute>} />
          <Route path="/dashboard/tasks" element={<ClientRoute><ClientTasks /></ClientRoute>} />
          <Route path="/dashboard/profile" element={<ClientRoute><ClientProfile /></ClientRoute>} />
          <Route path="/dashboard/contracts" element={<ClientRoute><ClientContracts /></ClientRoute>} />
          <Route path="/dashboard/documents" element={<ClientRoute><ClientDocuments /></ClientRoute>} />
          <Route path="/dashboard/deliverables" element={<ClientRoute><ClientDeliverables /></ClientRoute>} />
          <Route path="/dashboard/collaboration" element={<ClientRoute><ClientCollaboration /></ClientRoute>} />
          <Route path="/partner" element={<PartnerApplication />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/portfolio" element={<AdminRoute><AdminPortfolio /></AdminRoute>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
