import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { projectAPI } from '../api/axios'
import { PROJECT_TYPE_LABELS, STATUS_CONFIG } from '../data/projectTypes'
import {
  LayoutDashboard, FolderOpen, LogOut, Menu, X,
  Clock, AlertCircle, Eye, CheckCircle, ArrowRight,
  User, Plus, Calendar, ChevronRight, ChevronLeft, FileText,
  TrendingUp, Package, Receipt, CreditCard, CheckSquare, Settings,
  Bug, Search, Handshake, Users,
} from 'lucide-react'

const navItems = [
  { id: 'dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
  { id: 'projects', label: 'Mes projets', icon: FolderOpen },
  { id: 'quotes', label: 'Devis', icon: FileText },
  { id: 'invoices', label: 'Factures', icon: Receipt },
  { id: 'payments', label: 'Paiements', icon: CreditCard },
  { id: 'tasks', label: 'Tâches', icon: CheckSquare },
  { id: 'partner', label: 'Partenariat', icon: Handshake },
  { id: 'collaboration', label: 'Collaboration', icon: Users },
  { id: 'profile', label: 'Profil', icon: Settings },
]

const statusIcons = {
  pending: Clock,
  analysis: Search,
  quotation: FileText,
  in_progress: AlertCircle,
  testing: Bug,
  delivered: Package,
  completed: CheckCircle,
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    projectAPI.getMyProjects()
      .then((res) => setProjects(res.data.projects))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const activeCount = projects.filter((p) => p.status !== 'completed').length
  const completedCount = projects.filter((p) => p.status === 'completed').length
  const pendingCount = projects.filter((p) => p.status === 'pending').length

  const statusStyle = (status) => {
    const cfg = STATUS_CONFIG[status]
    return cfg?.class || 'bg-gray-50 text-gray-600 border-gray-200'
  }

  const handleNavigate = (path) => {
    setSidebarOpen(false)
    navigate(path)
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard()
      case 'projects': return renderProjects()
      case 'quotes': handleNavigate('/dashboard/quotes'); return null
      case 'invoices': handleNavigate('/dashboard/invoices'); return null
      case 'payments': handleNavigate('/dashboard/payments'); return null
      case 'tasks': handleNavigate('/dashboard/tasks'); return null
      case 'partner': handleNavigate('/partner'); return null
      case 'collaboration': handleNavigate('/dashboard/collaboration'); return null
      case 'profile': handleNavigate('/dashboard/profile'); return null
      default: return renderDashboard()
    }
  }

  const renderDashboard = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Bonjour, {user?.name || 'Client'}</h1>
        <p className="text-sm text-gray-500 mt-1">Bienvenue sur votre espace client</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <FolderOpen className="w-5 h-5 text-blue-600 mb-3" />
          <p className="text-2xl font-semibold text-gray-900">{projects.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total projets</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <TrendingUp className="w-5 h-5 text-cyan-600 mb-3" />
          <p className="text-2xl font-semibold text-gray-900">{activeCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">En cours</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <CheckCircle className="w-5 h-5 text-emerald-600 mb-3" />
          <p className="text-2xl font-semibold text-gray-900">{completedCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">Terminés</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <Clock className="w-5 h-5 text-amber-600 mb-3" />
          <p className="text-2xl font-semibold text-gray-900">{pendingCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">En attente</p>
        </div>
      </div>

      {projects.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Projets récents</h2>
            <button onClick={() => setActiveTab('projects')} className="text-xs text-blue-600 hover:text-blue-700 font-medium">Voir tout</button>
          </div>
          <div className="divide-y divide-gray-50">
            {projects.slice(0, 3).map((p) => {
              const Icon = statusIcons[p.status] || Clock
              const cfg = STATUS_CONFIG[p.status]
              return (
                <div key={p._id || p.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition cursor-pointer" onClick={() => { setSelectedProject(p); setActiveTab('projects') }}>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{p.projectTitle}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {PROJECT_TYPE_LABELS[p.projectType] || p.projectType}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusStyle(p.status)}`}>
                    <Icon className="w-3 h-3" />
                    {cfg?.label || p.status}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <button
        onClick={() => navigate('/dashboard/projects/new')}
        className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl p-5 text-left shadow-lg hover:shadow-xl transition-all group"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Nouveau projet</p>
            <p className="text-xs text-blue-100 mt-0.5">Soumettez votre cahier des charges en quelques minutes</p>
          </div>
          <Plus className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" />
        </div>
      </button>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button onClick={() => navigate('/dashboard/quotes')} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-left hover:border-blue-200 hover:shadow-md transition-all group">
          <FileText className="w-5 h-5 text-blue-600 mb-3 group-hover:scale-110 transition-transform" />
          <p className="text-sm font-semibold text-gray-900">Devis</p>
          <p className="text-xs text-gray-400 mt-0.5">Voir mes devis</p>
        </button>
        <button onClick={() => navigate('/dashboard/invoices')} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-left hover:border-emerald-200 hover:shadow-md transition-all group">
          <Receipt className="w-5 h-5 text-emerald-600 mb-3 group-hover:scale-110 transition-transform" />
          <p className="text-sm font-semibold text-gray-900">Factures</p>
          <p className="text-xs text-gray-400 mt-0.5">Gérer mes factures</p>
        </button>
        <button onClick={() => navigate('/dashboard/payments')} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-left hover:border-amber-200 hover:shadow-md transition-all group">
          <CreditCard className="w-5 h-5 text-amber-600 mb-3 group-hover:scale-110 transition-transform" />
          <p className="text-sm font-semibold text-gray-900">Paiements</p>
          <p className="text-xs text-gray-400 mt-0.5">Payer en ligne</p>
        </button>
        <button onClick={() => navigate('/dashboard/tasks')} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-left hover:border-purple-200 hover:shadow-md transition-all group">
          <CheckSquare className="w-5 h-5 text-purple-600 mb-3 group-hover:scale-110 transition-transform" />
          <p className="text-sm font-semibold text-gray-900">Tâches</p>
          <p className="text-xs text-gray-400 mt-0.5">Suivi des tâches</p>
        </button>
      </div>

      {!loading && projects.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <Package className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Aucun projet pour le moment</p>
          <p className="text-gray-400 text-xs mt-1">Créez votre premier projet pour commencer</p>
        </div>
      )}
    </div>
  )

  const renderProjects = () => {
    if (selectedProject) return renderProjectDetail()
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Mes projets</h1>
            <p className="text-sm text-gray-500 mt-1">{projects.length} projet{projects.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={() => navigate('/dashboard/projects/new')}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> Nouveau projet
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <Package className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucun projet</p>
            <p className="text-gray-400 text-xs mt-1">Créez votre premier projet pour commencer</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {projects.map((p) => {
              const Icon = statusIcons[p.status] || Clock
              const cfg = STATUS_CONFIG[p.status]
              return (
                <div key={p._id || p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-3 hover:border-gray-200 transition cursor-pointer" onClick={() => setSelectedProject(p)}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900">{p.projectTitle}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {PROJECT_TYPE_LABELS[p.projectType] || p.projectType}
                        {p.urgency ? ` · Urgence: ${p.urgency}` : ''}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border shrink-0 ${statusStyle(p.status)}`}>
                      <Icon className="w-3 h-3" />
                      {cfg?.label || p.status}
                    </span>
                  </div>
                  {p.description && (
                    <p className="text-sm text-gray-500 line-clamp-2">{p.description}</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-gray-400">
                      {new Date(p.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700">
                      Détails <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  const renderProjectDetail = () => {
    const p = selectedProject
    if (!p) return null
    const Icon = statusIcons[p.status] || Clock
    const cfg = STATUS_CONFIG[p.status]

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedProject(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Retour aux projets
          </button>
          <Link
            to={`/dashboard/projects/${p._id || p.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Voir la conversation <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                {PROJECT_TYPE_LABELS[p.projectType] || p.projectType}
              </span>
              <h1 className="text-2xl font-semibold text-gray-900 mt-0.5">{p.projectTitle}</h1>
              <p className="text-sm text-gray-400 mt-1">
                Créé le {new Date(p.createdAt).toLocaleDateString('fr-FR')}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusStyle(p.status)}`}>
              <Icon className="w-3.5 h-3.5" />
              {cfg?.label || p.status}
            </span>
          </div>

          {p.urgency && (
            <div className="flex items-center gap-1.5 text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg w-fit">
              Urgence: <span className="capitalize font-medium">{p.urgency}</span>
            </div>
          )}

          {p.description && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-sm text-gray-700">{p.description}</p>
            </div>
          )}
        </div>

        {p.formData && Object.keys(p.formData).length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Cahier des charges</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {Object.entries(p.formData).map(([key, value]) => {
                if (!value || (Array.isArray(value) && value.length === 0)) return null
                return (
                  <div key={key} className="bg-gray-50 rounded-xl p-4">
                    <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">{key}</span>
                    <p className="text-sm font-medium text-gray-900 mt-1">
                      {Array.isArray(value) ? value.join(', ') : value}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {p.comments && p.comments.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Commentaires ({p.comments.length})</h2>
            <div className="space-y-3">
              {p.comments.map((c) => (
                <div key={c._id} className={`flex gap-3 ${c.isAdmin ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    c.isAdmin ? 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {c.author?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className={`flex-1 max-w-[80%] ${c.isAdmin ? 'text-right' : ''}`}>
                    <div className={`inline-block text-left rounded-xl px-4 py-2.5 ${
                      c.isAdmin ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'
                    }`}>
                      <p className="text-xs font-semibold mb-0.5 opacity-80">{c.author}</p>
                      <p className="text-sm">{c.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-full lg:h-screen w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Proxima Digital" className="w-8 h-8 rounded-lg object-cover" />
            <span className="text-sm font-semibold text-gray-900">Proxima Digital</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSelectedProject(null); setSidebarOpen(false) }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === item.id && !selectedProject
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${activeTab === item.id && !selectedProject ? 'text-white' : 'text-gray-400'}`} />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600 hover:text-gray-900">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 sm:gap-3 ml-auto">
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500 shrink-0">
                <User className="w-4 h-4 text-gray-400" />
                {user?.name || 'Client'}
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shadow-md shrink-0">
                {(user?.name || 'C').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 lg:px-8 py-8">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}
