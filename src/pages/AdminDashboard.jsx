import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminAPI, projectAPI, contactAPI, newsletterAPI, deliverableAPI, quoteAPI, invoiceAPI, paymentAPI, taskAPI, contractAPI, documentAPI, partnerAPI } from '../api/axios'
import { portfolioAPI } from '../api/portfolioAPI'
import { PROJECT_TYPES, PROJECT_TYPE_LABELS, STATUS_CONFIG } from '../data/projectTypes'
import {
  LayoutDashboard, Users, FolderOpen, MessageSquare, Mail, LogOut, Menu, X,
  TrendingUp, CheckCircle, Clock, AlertCircle, Package, Trash2, Plus,
  ChevronRight, ChevronLeft, Calendar, FileText, Image, ExternalLink,
  Shield, Search, Send, Download, Eye, Edit, Upload, Paperclip, Globe,
  Filter, MessageCircle, Receipt, CreditCard, CheckSquare, DollarSign,
  Bug, Pen, Handshake,
} from 'lucide-react'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const navItems = [
    { id: 'overview', label: t('admin.nav.overview'), icon: LayoutDashboard },
    { id: 'clients', label: t('admin.nav.clients'), icon: Users },
    { id: 'projects', label: t('admin.nav.projects'), icon: FolderOpen },
    { id: 'quotes', label: 'Devis', icon: FileText },
    { id: 'invoices', label: 'Factures', icon: Receipt },
    { id: 'payments', label: 'Paiements', icon: CreditCard },
    { id: 'tasks', label: 'Tâches', icon: CheckSquare },
    { id: 'contracts', label: 'Contrats', icon: FileText },
    { id: 'documents', label: 'Documents', icon: Shield },
    { id: 'partners', label: 'Partenaires', icon: Handshake },
    { id: 'collaborators', label: 'Collaborateurs', icon: Users },
    { id: 'portfolio', label: t('admin.nav.portfolio'), icon: Image },
    { id: 'contacts', label: t('admin.nav.contacts'), icon: MessageSquare },
    { id: 'newsletter', label: t('admin.nav.newsletter'), icon: Mail },
    { id: 'deliverables', label: 'Livrables', icon: Package },
  ]

  const [stats, setStats] = useState(null)
  const [clients, setClients] = useState([])
  const [projects, setProjects] = useState([])
  const [contacts, setContacts] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)
  const [contracts, setContracts] = useState([])
  const [documents, setDocuments] = useState([])
  const [partners, setPartners] = useState([])
  const [collaborators, setCollaborators] = useState([])
  const [showCollaboratorModal, setShowCollaboratorModal] = useState(false)
  const [selectedCollaborator, setSelectedCollaborator] = useState(null)
  const [collaboratorForm, setCollaboratorForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [selectedProject, setSelectedProject] = useState(null)
  const [projectTypeFilter, setProjectTypeFilter] = useState('')

  const [deliverableProject, setDeliverableProject] = useState(null)
  const [deliverables, setDeliverables] = useState([])
  const [showAddDeliverable, setShowAddDeliverable] = useState(false)
  const [deliverableForm, setDeliverableForm] = useState({
    projectId: '', name: '', type: 'file', url: '', file: null,
  })

  const [quotes, setQuotes] = useState([])
  const [invoices, setInvoices] = useState([])
  const [payments, setPayments] = useState([])
  const [tasks, setTasks] = useState([])
  const [showQuoteModal, setShowQuoteModal] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [quoteForm, setQuoteForm] = useState({ projectId: '', clientId: '', title: 'Devis', items: [{ description: '', quantity: 1, unitPrice: 0 }], notes: '', validityDate: '', deliveryDelay: '', deposit: { type: 'percentage', value: 0 }, paymentMethod: '', revisionTerms: '', paymentTerms: '' })
  const [invoiceForm, setInvoiceForm] = useState({ projectId: '', clientId: '', quoteId: '', title: 'Facture', items: [{ description: '', quantity: 1, unitPrice: 0 }], amount: 0, dueDate: '', notes: '' })
  const [taskForm, setTaskForm] = useState({ projectId: '', title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' })
  const [paymentForm, setPaymentForm] = useState({ invoiceId: '', amount: 0, method: 'card' })
  const [selectedQuote, setSelectedQuote] = useState(null)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [selectedTask, setSelectedTask] = useState(null)
  const [taskFilter, setTaskFilter] = useState('')
  const [selectedContract, setSelectedContract] = useState(null)
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [selectedPartner, setSelectedPartner] = useState(null)
  const [showContractModal, setShowContractModal] = useState(false)
  const [showDocumentModal, setShowDocumentModal] = useState(false)
  const [contractForm, setContractForm] = useState({ clientId: '', projectId: '', title: '', contractType: 'service', description: '', terms: '' })
  const [documentForm, setDocumentForm] = useState({ clientId: '', projectId: '', name: '', type: 'contract', description: '', fileUrl: '' })

  const [showNewProject, setShowNewProject] = useState(false)
  const [newProject, setNewProject] = useState({
    clientId: '', name: '', type: 'custom', pack: '', customDescription: '',
    description: '', status: 'pending', progress: 0, urgency: 'normal',
  })

  const [campaign, setCampaign] = useState({ subject: '', html: '' })
  const [sending, setSending] = useState(false)
  const [campaignResult, setCampaignResult] = useState(null)

  const [portfolioProjects, setPortfolioProjects] = useState([])
  const [showPortfolioModal, setShowPortfolioModal] = useState(false)
  const [editingPortfolio, setEditingPortfolio] = useState(null)
  const [portfolioForm, setPortfolioForm] = useState({
    title: '', description: '', category: 'Logo', tags: '', image: '',
    projectUrl: '', appUrl: '', files: [],
  })
  const [uploading, setUploading] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)

  const [commentText, setCommentText] = useState('')
  const [sendingComment, setSendingComment] = useState(false)

  useEffect(() => {
    if (authLoading) return
    if (!user?.isAdmin && !user?.role) {
      navigate('/dashboard')
      return
    }
    loadData()
  }, [authLoading])

  const loadData = async () => {
    setLoading(true)

    const safe = async (fn, fallback = null) => {
      try { return await fn() } catch (e) { console.error(e); return { data: fallback } }
    }

    const [statsRes, clientsRes, projectsRes, contactsRes, subsRes, portfolioRes, quotesRes, invoicesRes, paymentsRes, tasksRes, contractsRes, documentsRes, partnersRes, collaboratorsRes] = await Promise.all([
      safe(() => adminAPI.getStats(), { stats: null }),
      safe(() => adminAPI.getClients(), { clients: [] }),
      safe(() => projectAPI.getAll(), { projects: [] }),
      safe(() => contactAPI.getAll(), { contacts: [] }),
      safe(() => newsletterAPI.getAll(), { subscribers: [] }),
      safe(() => portfolioAPI.getAll(), { projects: [] }),
      safe(() => quoteAPI.getAll(), { quotes: [] }),
      safe(() => invoiceAPI.getAll(), { invoices: [] }),
      safe(() => paymentAPI.getAll(), { payments: [] }),
      safe(() => taskAPI.getAll(), { tasks: [] }),
      safe(() => contractAPI.getAll(), { contracts: [] }),
      safe(() => documentAPI.getAll(), { documents: [] }),
      safe(() => partnerAPI.getAll(), { partners: [] }),
      safe(() => adminAPI.getCollaborators(), { collaborators: [] }),
    ])

    setStats(statsRes.data.stats)
    setClients(clientsRes.data.clients)
    setProjects(projectsRes.data.projects)
    setContacts(contactsRes.data.contacts)
    setSubscribers(subsRes.data.subscribers)
    setPortfolioProjects(portfolioRes.data.projects || [])
    setQuotes(quotesRes.data.quotes)
    setInvoices(invoicesRes.data.invoices)
    setPayments(paymentsRes.data.payments)
    setTasks(tasksRes.data.tasks)
    setContracts(contractsRes.data.contracts || [])
    setDocuments(documentsRes.data.documents || [])
    setPartners(partnersRes.data.partners || [])
    setCollaborators(collaboratorsRes.data.collaborators || [])

    setLoading(false)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleDeleteClient = async (id) => {
    if (!confirm(t('admin.clients.deleteConfirm'))) return
    await adminAPI.removeClient(id)
    loadData()
  }

  const handleDeleteContact = async (id) => {
    await contactAPI.remove(id)
    loadData()
  }

  const handleDeleteSubscriber = async (id) => {
    await newsletterAPI.remove(id)
    loadData()
  }

  const handleContactStatus = async (id, status) => {
    await contactAPI.updateStatus(id, status)
    loadData()
  }

  const handleDeleteProject = async (id) => {
    if (!confirm(t('admin.projects.deleteConfirm'))) return
    await projectAPI.delete(id)
    setSelectedProject(null)
    loadData()
  }

  const handleProgressUpdate = async (id, progress) => {
    await projectAPI.updateProgress(id, progress)
    loadData()
  }

  const handleStatusChange = async (id, status) => {
    await projectAPI.updateStatus(id, status)
    loadData()
    if (selectedProject?._id === id) {
      setSelectedProject((prev) => prev ? { ...prev, status } : prev)
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    setSendingComment(true)
    try {
      const res = await projectAPI.addComment(selectedProject._id, { text: commentText })
      setSelectedProject(res.data.project)
      setCommentText('')
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    } finally {
      setSendingComment(false)
    }
  }

  const handleCreateProject = async (e) => {
    e.preventDefault()
    try {
      await projectAPI.create({
        clientId: newProject.clientId,
        projectTitle: newProject.name,
        projectType: newProject.type,
        description: newProject.description,
        urgency: newProject.urgency,
      })
      setShowNewProject(false)
      setNewProject({
        clientId: '', name: '', type: 'custom', pack: '', customDescription: '',
        description: '', status: 'pending', progress: 0, urgency: 'normal',
      })
      loadData()
    } catch (err) {
      alert(err.response?.data?.message || t('admin.errorPrefix'))
    }
  }

  const handlePortfolioSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        title: portfolioForm.title,
        description: portfolioForm.description,
        category: portfolioForm.category,
        tags: portfolioForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
        projectUrl: portfolioForm.projectUrl,
        appUrl: portfolioForm.appUrl,
        image: portfolioForm.image,
        files: portfolioForm.files,
      }
      if (editingPortfolio) {
        await portfolioAPI.update(editingPortfolio._id, data)
      } else {
        await portfolioAPI.create(data)
      }
      setShowPortfolioModal(false)
      setEditingPortfolio(null)
      setPortfolioForm({ title: '', description: '', category: 'Logo', tags: '', image: '', projectUrl: '', appUrl: '', files: [] })
      const res = await portfolioAPI.getAll()
      setPortfolioProjects(res.data.projects || [])
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de l\'enregistrement.')
    }
  }

  const handleEditPortfolio = (project) => {
    setEditingPortfolio(project)
    setPortfolioForm({
      title: project.title || '',
      description: project.description || '',
      category: project.category || 'Logo',
      tags: (project.tags || []).join(', '),
      image: project.image || '',
      projectUrl: project.projectUrl || '',
      appUrl: project.appUrl || '',
      files: project.files || [],
    })
    setShowPortfolioModal(true)
  }

  const handleDeletePortfolio = async (id) => {
    if (!confirm('Supprimer ce projet du portfolio ?')) return
    try {
      await portfolioAPI.delete(id)
      const res = await portfolioAPI.getAll()
      setPortfolioProjects(res.data.projects || [])
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la suppression.')
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await portfolioAPI.uploadImage(file)
      setPortfolioForm((prev) => ({ ...prev, image: res.data.url }))
    } catch {
      const url = URL.createObjectURL(file)
      setPortfolioForm((prev) => ({ ...prev, image: url }))
    } finally {
      setUploading(false)
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploadingFile(true)
    try {
      const res = await portfolioAPI.uploadFile(file)
      setPortfolioForm((prev) => ({
        ...prev,
        files: [...(prev.files || []), { name: res.data.name, url: res.data.url }],
      }))
    } catch {
      const url = URL.createObjectURL(file)
      setPortfolioForm((prev) => ({
        ...prev,
        files: [...(prev.files || []), { name: file.name, url }],
      }))
    } finally {
      setUploadingFile(false)
    }
  }

  const handleRemoveFile = (index) => {
    setPortfolioForm((prev) => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index),
    }))
  }

  const handleSendCampaign = async (e) => {
    e.preventDefault()
    setSending(true)
    setCampaignResult(null)
    try {
      const res = await newsletterAPI.sendCampaign(campaign)
      setCampaignResult({ type: 'success', message: res.data.message })
      setCampaign({ subject: '', html: '' })
    } catch (err) {
      setCampaignResult({ type: 'error', message: err.response?.data?.message || t('admin.newsletter.errorSend') })
    } finally {
      setSending(false)
    }
  }

  const handleLoadDeliverables = async (projectId) => {
    if (!projectId) { setDeliverables([]); return }
    try {
      const res = await deliverableAPI.getByProject(projectId)
      setDeliverables(res.data.deliverables)
    } catch {
      setDeliverables([])
    }
  }

  const handleDeliverableCreate = async (e) => {
    e.preventDefault()
    try {
      const data = {
        projectId: deliverableForm.projectId,
        name: deliverableForm.name,
        type: deliverableForm.type,
        url: deliverableForm.type === 'link' ? deliverableForm.url : '',
        file: deliverableForm.file || undefined,
      }
      await deliverableAPI.create(data)
      setShowAddDeliverable(false)
      setDeliverableForm({ projectId: deliverableForm.projectId, name: '', type: 'file', url: '', file: null })
      handleLoadDeliverables(deliverableForm.projectId)
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la création du livrable.')
    }
  }

  const handleDeleteDeliverable = async (id) => {
    if (!confirm('Supprimer ce livrable ?')) return
    try {
      await deliverableAPI.remove(id)
      handleLoadDeliverables(deliverableProject?._id)
    } catch {
      alert('Erreur lors de la suppression.')
    }
  }

  const handleMarkDelivered = async (id) => {
    if (!confirm('Marquer ce projet comme livré ?')) return
    try {
      await projectAPI.updateProgress(id, 100)
      await projectAPI.update(id, { status: 'completed' })
      handleLoadDeliverables(id)
      loadData()
    } catch {
      alert('Erreur lors de la mise à jour.')
    }
  }

  const statusIcons = {
    pending: Clock,
    analysis: Search,
    quotation: FileText,
    in_progress: AlertCircle,
    testing: Bug,
    delivered: Package,
    completed: CheckCircle,
  }

  const statusClass = (status) => {
    const cfg = STATUS_CONFIG[status]
    return cfg?.class || 'bg-gray-50 text-gray-600 border-gray-200'
  }

  const getTypeLabel = (type) => PROJECT_TYPE_LABELS[type] || type

  const filteredProjects = projectTypeFilter
    ? projects.filter((p) => p.projectType === projectTypeFilter)
    : projects

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview()
      case 'clients': return renderClients()
      case 'projects': return renderProjects()
      case 'quotes': return renderAdminQuotes()
      case 'invoices': return renderAdminInvoices()
      case 'payments': return renderAdminPayments()
      case 'tasks': return renderAdminTasks()
      case 'contracts': return renderAdminContracts()
      case 'documents': return renderAdminDocuments()
      case 'partners': return renderAdminPartners()
      case 'collaborators': return renderCollaborators()
      case 'contacts': return renderContacts()
      case 'portfolio': return renderPortfolio()
      case 'newsletter': return renderNewsletter()
      case 'deliverables': return renderDeliverables()
      default: return renderOverview()
    }
  }

  const renderOverview = () => {
    if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
    if (!stats) return <p className="text-gray-500 text-center py-20">{t('admin.overview.noData')}</p>

    const statCards = [
      { label: t('admin.overview.statsClients'), value: stats.totalClients, icon: Users, color: 'from-blue-600 to-cyan-500' },
      { label: t('admin.overview.statsProjects'), value: stats.totalProjects, icon: FolderOpen, color: 'from-blue-600 to-indigo-500' },
      { label: t('admin.overview.statsInProgress'), value: stats.inProgressProjects, icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
      { label: t('admin.overview.statsCompleted'), value: stats.completedProjects, icon: CheckCircle, color: 'from-emerald-500 to-teal-500' },
      { label: 'Revenus', value: stats.totalRevenue ? `${stats.totalRevenue.toFixed(2)} €` : '0 €', icon: DollarSign, color: 'from-emerald-500 to-teal-500' },
      { label: 'Devis acceptés', value: stats.acceptedQuotes || 0, icon: FileText, color: 'from-blue-500 to-indigo-500' },
      { label: t('admin.overview.statsContacts'), value: stats.newContacts, icon: MessageSquare, color: 'from-blue-500 to-indigo-500' },
      { label: t('admin.overview.statsSubscribers'), value: stats.totalSubscribers, icon: Mail, color: 'from-cyan-500 to-teal-500' },
    ]

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">{t('admin.overview.title')}</h1>
          <p className="text-sm text-gray-400 mt-1">{t('admin.overview.sub')}</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon
            return (
              <div key={card.label} className="bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-800 hover:border-gray-700 transition">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-semibold text-white">{card.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{card.label}</p>
              </div>
            )
          })}
        </div>
        {stats.revenueByMonth && stats.revenueByMonth.length > 0 && (
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-sm font-semibold text-white mb-4">Revenus mensuels</h2>
            <div className="space-y-2">
              {stats.revenueByMonth.slice(-6).map((item) => (
                <div key={item.month} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-16">{item.month}</span>
                  <div className="flex-1 h-5 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: `${Math.min(100, (item.total / Math.max(...stats.revenueByMonth.map(r => r.total))) * 100)}%` }} />
                  </div>
                  <span className="text-xs font-medium text-white w-20 text-right">{item.total.toFixed(2)} €</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderClients = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">{t('admin.clients.title')}</h1>
          <p className="text-sm text-gray-400 mt-1">{clients.length} client{clients.length !== 1 ? 's' : ''} inscrit{clients.length !== 1 ? 's' : ''}.</p>
        </div>
      </div>
      {clients.length === 0 ? (
        <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
          <Users className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 text-sm">{t('admin.clients.empty')}</p>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl shadow-sm border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">{t('admin.clients.tableName')}</th>
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">{t('admin.clients.tableEmail')}</th>
                  <th className="text-center px-6 py-3 text-gray-400 font-medium">{t('admin.clients.tableProjects')}</th>
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">{t('admin.clients.tableDate')}</th>
                  <th className="text-right px-6 py-3 text-gray-400 font-medium">{t('admin.clients.tableActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {clients.map((client) => (
                  <tr key={client._id} className="hover:bg-gray-800/50 transition">
                    <td className="px-6 py-4 text-white font-medium">{client.name}</td>
                    <td className="px-6 py-4 text-gray-400">{client.email}</td>
                    <td className="px-6 py-4 text-center text-gray-300">{client.projectCount}</td>
                    <td className="px-6 py-4 text-gray-400">{new Date(client.createdAt).toLocaleDateString('fr-FR')}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDeleteClient(client._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )

  const renderProjects = () => {
    if (selectedProject) return renderProjectDetail()
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">{t('admin.projects.title')}</h1>
            <p className="text-sm text-gray-400 mt-1">{projects.length} projet{projects.length !== 1 ? 's' : ''}.</p>
          </div>
          <button onClick={() => setShowNewProject(true)} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all active:scale-[0.98]">
            <Plus className="w-4 h-4" /> {t('admin.projects.new')}
          </button>
        </div>

        {showNewProject && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowNewProject(false)}>
            <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-semibold text-white mb-4">{t('admin.projects.modalTitle')}</h2>
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.projects.modalClient')}</label>
                    <select required value={newProject.clientId} onChange={(e) => setNewProject({...newProject, clientId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                      <option value="">{t('admin.projects.modalSelectClient')}</option>
                    {clients.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.email})</option>)}
                  </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.projects.modalName')}</label>
                    <input required value={newProject.name} onChange={(e) => setNewProject({...newProject, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder={t('admin.projects.modalNamePlaceholder')} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.projects.modalType')}</label>
                  <select value={newProject.type} onChange={(e) => setNewProject({...newProject, type: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                    <option value="custom">{t('admin.projects.modalTypeCustom')}</option>
                    <option value="pack">{t('admin.projects.modalTypePack')}</option>
                  </select>
                </div>
                {newProject.type === 'pack' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.projects.modalPack')}</label>
                    <select value={newProject.pack} onChange={(e) => setNewProject({...newProject, pack: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                      <option value="Starter">Starter</option>
                      <option value="Business">Business</option>
                      <option value="Premium">Premium</option>
                    </select>
                  </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.projects.modalDescription')}</label>
                  <textarea value={newProject.description} onChange={(e) => setNewProject({...newProject, description: e.target.value})} rows={3} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.projects.modalProgress')}</label>
                    <input type="number" min="0" max="100" value={newProject.progress} onChange={(e) => setNewProject({...newProject, progress: Number(e.target.value)})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Urgence</label>
                    <select value={newProject.urgency} onChange={(e) => setNewProject({...newProject, urgency: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                      <option value="urgent">Urgent</option>
                      <option value="normal">Normal</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowNewProject(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">{t('admin.projects.modalCancel')}</button>
                  <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">{t('admin.projects.modalCreate')}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={projectTypeFilter}
            onChange={(e) => setProjectTypeFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="">Tous les types</option>
            {PROJECT_TYPES.map((pt) => (
              <option key={pt.id} value={pt.id}>{pt.label}</option>
            ))}
          </select>
          {projectTypeFilter && (
            <button
              onClick={() => setProjectTypeFilter('')}
              className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded-lg hover:bg-gray-800 transition"
            >
              Réinitialiser
            </button>
          )}
          <span className="text-xs text-gray-500 ml-auto">{filteredProjects.length} projet{filteredProjects.length !== 1 ? 's' : ''}</span>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
            <Package className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">{t('admin.projects.empty')}</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredProjects.map((p) => {
              const Icon = statusIcons[p.status] || Clock
              const cfg = STATUS_CONFIG[p.status]
              return (
                <div key={p._id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-semibold text-white">{p.projectTitle}</h3>
                        <span className="text-xs text-gray-500">— {p.clientId?.name || t('admin.projects.unknownClient')}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">{getTypeLabel(p.projectType)}</span>
                        {p.urgency && <span className="text-xs text-gray-500 capitalize">Urgence: {p.urgency}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${statusClass(p.status)}`}>
                        <Icon className="w-3 h-3" />{cfg?.label || p.status}
                      </span>
                      <button onClick={() => setSelectedProject(p)} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-gray-800 transition"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => handleDeleteProject(p._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  {p.description && (
                    <p className="text-sm text-gray-500 line-clamp-1 mb-2">{p.description}</p>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${p.status === 'completed' ? 'bg-emerald-500' : 'bg-gradient-to-r from-blue-600 to-cyan-500'}`} style={{ width: `${p.progress || 0}%` }} />
                    </div>
                    <span className="text-xs font-medium text-gray-400 w-8 text-right">{p.progress || 0}%</span>
                    <div className="flex items-center gap-1">
                      {[0, 25, 50, 75, 100].map((v) => (
                        <button
                          key={v}
                          onClick={() => handleProgressUpdate(p._id, v)}
                          className={`w-6 h-5 text-[10px] rounded font-medium transition ${
                            (p.progress || 0) === v ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-500 hover:bg-gray-700'
                          }`}
                        >
                          {v}%
                        </button>
                      ))}
                    </div>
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
        <button onClick={() => setSelectedProject(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition">
          <ChevronLeft className="w-4 h-4" /> {t('admin.projects.detailBack')}
        </button>

        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{getTypeLabel(p.projectType)}</span>
              <h2 className="text-xl font-semibold text-white mt-0.5">{p.projectTitle}</h2>
              <p className="text-sm text-gray-400 mt-1">
                {p.clientId?.name} · {p.clientId?.email}
                {p.urgency ? ` · Urgence: ${p.urgency}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusClass(p.status)}`}>
                <Icon className="w-3.5 h-3.5" />{cfg?.label || p.status}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Statut:</span>
            <select
              value={p.status}
              onChange={(e) => handleStatusChange(p._id, e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="pending">En attente</option>
              <option value="in_progress">En cours</option>
              <option value="review">En révision</option>
              <option value="completed">Terminé</option>
            </select>
          </div>

          {p.urgency && (
            <div className="flex items-center gap-1.5 text-sm text-gray-400 bg-gray-800 px-3 py-1.5 rounded-lg w-fit capitalize">
              Urgence: {p.urgency}
            </div>
          )}

          {p.description && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-sm text-gray-300">{p.description}</p>
            </div>
          )}

          {p.progress !== undefined && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-400">{t('admin.projects.detailProgress')}</span>
                <span className="text-sm font-semibold text-white">{p.progress}%</span>
              </div>
              <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${p.status === 'completed' ? 'bg-emerald-500' : 'bg-gradient-to-r from-blue-600 to-cyan-500'}`} style={{ width: `${p.progress}%` }} />
              </div>
            </div>
          )}
        </div>

        {p.formData && Object.keys(p.formData).length > 0 && (
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-sm font-semibold text-white mb-4">Cahier des charges</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {Object.entries(p.formData).map(([key, value]) => {
                if (!value || (Array.isArray(value) && value.length === 0)) return null
                return (
                  <div key={key} className="bg-gray-800 rounded-xl p-4">
                    <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">{key}</span>
                    <p className="text-sm font-medium text-gray-200 mt-1">
                      {Array.isArray(value) ? value.join(', ') : value}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-gray-500" />
            Commentaires ({p.comments?.length || 0})
          </h2>

          <div className="space-y-4 mb-6 max-h-80 overflow-y-auto">
            {(!p.comments || p.comments.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-6">Aucun commentaire pour le moment</p>
            )}
            {p.comments?.map((c) => (
              <div key={c._id} className={`flex gap-3 ${c.isAdmin ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  c.isAdmin
                    ? 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white'
                    : 'bg-gray-700 text-gray-300'
                }`}>
                  {c.author?.charAt(0).toUpperCase() || '?'}
                </div>
                <div className={`flex-1 max-w-[80%] ${c.isAdmin ? 'text-right' : ''}`}>
                  <div className={`inline-block text-left rounded-xl px-4 py-2.5 ${
                    c.isAdmin ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-200'
                  }`}>
                    <p className="text-xs font-semibold mb-0.5 opacity-80">{c.author}</p>
                    <p className="text-sm">{c.text}</p>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">
                    {new Date(c.createdAt).toLocaleDateString('fr-FR')} à {new Date(c.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddComment} className="flex gap-3">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Écrivez une réponse..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder-gray-500"
            />
            <button
              type="submit"
              disabled={sendingComment || !commentText.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendingComment ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Envoyer
            </button>
          </form>
        </div>
      </div>
    )
  }

  const renderContacts = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t('admin.contacts.title')}</h1>
        <p className="text-sm text-gray-400 mt-1">{contacts.length} demande{contacts.length !== 1 ? 's' : ''}.</p>
      </div>
      {contacts.length === 0 ? (
        <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
          <MessageSquare className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 text-sm">{t('admin.contacts.empty')}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {contacts.map((c) => (
            <div key={c._id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-white">{c.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      c.status === 'new' ? 'bg-blue-500/10 text-blue-400' :
                      c.status === 'read' ? 'bg-gray-800 text-gray-400' : 'bg-emerald-500/10 text-emerald-400'
                    }`}>{c.status === 'new' ? t('admin.contacts.statusNew') : c.status === 'read' ? t('admin.contacts.statusRead') : t('admin.contacts.statusReplied')}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{c.email} · {new Date(c.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="flex items-center gap-1">
                  {c.status === 'new' && <button onClick={() => handleContactStatus(c._id, 'read')} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-gray-800 transition text-xs">{t('admin.contacts.markRead')}</button>}
                  {c.status !== 'replied' && <button onClick={() => handleContactStatus(c._id, 'replied')} className="text-emerald-400 hover:text-emerald-300 p-1.5 rounded-lg hover:bg-emerald-500/10 transition"><CheckCircle className="w-4 h-4" /></button>}
                  <button onClick={() => handleDeleteContact(c._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500">{t('admin.contacts.projectLabel')} :</span>
                <span className="text-gray-300 font-medium capitalize">{c.projectType?.replace('-', ' ')}</span>
              </div>
              <p className="text-sm text-gray-400 bg-gray-800/50 rounded-lg p-3">{c.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderPortfolio = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">{t('admin.nav.portfolio')}</h1>
          <p className="text-sm text-gray-400 mt-1">{portfolioProjects.length} projet{portfolioProjects.length !== 1 ? 's' : ''}.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/admin/portfolio" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">
            <ExternalLink className="w-4 h-4" /> Gestion complète
          </Link>
          <button onClick={() => { setEditingPortfolio(null); setPortfolioForm({ title: '', description: '', category: 'Logo', tags: '', image: '', projectUrl: '', appUrl: '', files: [] }); setShowPortfolioModal(true) }} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all active:scale-[0.98]">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
      </div>

      {showPortfolioModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowPortfolioModal(false)}>
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-4">{editingPortfolio ? 'Modifier le projet' : 'Nouveau projet'}</h2>
            <form onSubmit={handlePortfolioSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Titre</label>
                <input required value={portfolioForm.title} onChange={(e) => setPortfolioForm({...portfolioForm, title: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="Nom du projet" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea required value={portfolioForm.description} onChange={(e) => setPortfolioForm({...portfolioForm, description: e.target.value})} rows={3} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none" placeholder="Description du projet" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Catégorie</label>
                <select value={portfolioForm.category} onChange={(e) => setPortfolioForm({...portfolioForm, category: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                  {['Logo', 'Site Web', 'Application', 'Community Management', 'Branding', 'Design Graphique'].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Tags (séparés par des virgules)</label>
                <input value={portfolioForm.tags} onChange={(e) => setPortfolioForm({...portfolioForm, tags: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="e-commerce, startup, islamique" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">URL du site web</label>
                  <input value={portfolioForm.projectUrl} onChange={(e) => setPortfolioForm({...portfolioForm, projectUrl: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">URL de l'application</label>
                  <input value={portfolioForm.appUrl} onChange={(e) => setPortfolioForm({...portfolioForm, appUrl: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="https://... ou play store" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Image principale</label>
                <div className="flex items-center gap-3">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="text-sm text-gray-400 file:mr-3 file:px-4 file:py-2 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gray-800 file:text-white hover:file:bg-gray-700" />
                  {uploading && <span className="text-xs text-gray-500">Upload...</span>}
                </div>
                {portfolioForm.image && (
                  <div className="mt-2">
                    <img src={portfolioForm.image} alt="Aperçu" className="w-32 h-20 object-cover rounded-lg border border-gray-700" />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Fichiers (PDF, documents, etc.)</label>
                <div className="flex items-center gap-3">
                  <input type="file" onChange={handleFileUpload} className="text-sm text-gray-400 file:mr-3 file:px-4 file:py-2 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gray-800 file:text-white hover:file:bg-gray-700" />
                  {uploadingFile && <span className="text-xs text-gray-500">Upload...</span>}
                </div>
                {portfolioForm.files && portfolioForm.files.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {portfolioForm.files.map((f, i) => (
                      <div key={i} className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                          <span className="text-xs text-gray-300 truncate">{f.name}</span>
                        </div>
                        <button type="button" onClick={() => handleRemoveFile(i)} className="text-red-400 hover:text-red-300 shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowPortfolioModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">{editingPortfolio ? 'Modifier' : 'Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {portfolioProjects.length === 0 ? (
        <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
          <Image className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Aucun projet dans le portfolio.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolioProjects.map((p) => (
            <div key={p._id} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden hover:border-gray-700 transition group">
              <div className="relative h-40 bg-gray-800 overflow-hidden">
                {p.image ? (
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Image className="w-8 h-8 text-gray-600" />
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <span className="text-xs px-2 py-0.5 bg-blue-600/90 text-white rounded-full">{p.category}</span>
                </div>
              </div>
                <div className="p-4">
                <h3 className="text-sm font-semibold text-white mb-1">{p.title}</h3>
                <p className="text-xs text-gray-400 line-clamp-2 mb-3">{p.description}</p>
                {(p.projectUrl || p.appUrl) && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {p.projectUrl && (
                      <a href={p.projectUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300">
                        <Globe className="w-3 h-3" /> Site
                      </a>
                    )}
                    {p.appUrl && (
                      <a href={p.appUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-[10px] text-emerald-400 hover:text-emerald-300">
                        <ExternalLink className="w-3 h-3" /> App
                      </a>
                    )}
                  </div>
                )}
                {p.tags && p.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {p.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 bg-gray-800 text-gray-400 rounded-full">{tag}</span>
                    ))}
                  </div>
                )}
                {p.files && p.files.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {p.files.map((f, i) => (
                      <a key={i} href={f.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-gray-800 text-gray-400 rounded-full hover:text-white hover:bg-gray-700 transition">
                        <Paperclip className="w-2.5 h-2.5" /> {f.name.length > 15 ? f.name.slice(0, 15) + '...' : f.name}
                      </a>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                  <span className="text-[10px] text-gray-500">{p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR') : ''}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleEditPortfolio(p)} className="text-gray-500 hover:text-blue-400 p-1 rounded-lg hover:bg-gray-800 transition"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDeletePortfolio(p._id)} className="text-gray-500 hover:text-red-400 p-1 rounded-lg hover:bg-gray-800 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderNewsletter = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">{t('admin.newsletter.title')}</h1>
        <p className="text-sm text-gray-400 mt-1">{subscribers.length} abonné{subscribers.length !== 1 ? 's' : ''}.</p>
      </div>

      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
        <h2 className="text-base font-semibold text-white">{t('admin.newsletter.campaignTitle')}</h2>
        {campaignResult && (
          <div className={`text-sm px-4 py-3 rounded-xl ${campaignResult.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
            {campaignResult.message}
          </div>
        )}
        <form onSubmit={handleSendCampaign} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.newsletter.subjectLabel')}</label>
            <input required value={campaign.subject} onChange={(e) => setCampaign({...campaign, subject: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder={t('admin.newsletter.subjectPlaceholder')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">{t('admin.newsletter.contentLabel')}</label>
            <textarea required value={campaign.html} onChange={(e) => setCampaign({...campaign, html: e.target.value})} rows={8} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-y" placeholder={t('admin.newsletter.contentPlaceholder')} />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">{t('admin.newsletter.sentTo')} {subscribers.filter(s => s.subscribed).length} {t('admin.newsletter.subscriber')}{subscribers.filter(s => s.subscribed).length > 1 ? 's' : ''} {t('admin.newsletter.active')}.</p>
            <button type="submit" disabled={sending} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all active:scale-[0.98] disabled:opacity-60">
              <Send className="w-4 h-4" />
              {sending ? t('admin.newsletter.sending') : t('admin.newsletter.send')}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-6 py-3 text-gray-400 font-medium">{t('admin.newsletter.tableEmail')}</th>
                <th className="text-left px-6 py-3 text-gray-400 font-medium">{t('admin.newsletter.tableStatus')}</th>
                <th className="text-left px-6 py-3 text-gray-400 font-medium">{t('admin.newsletter.tableDate')}</th>
                <th className="text-right px-6 py-3 text-gray-400 font-medium">{t('admin.newsletter.tableActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {subscribers.map((s) => (
                <tr key={s._id} className="hover:bg-gray-800/50 transition">
                  <td className="px-6 py-4 text-white">{s.email}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.subscribed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-800 text-gray-500'}`}>
                      {s.subscribed ? t('admin.newsletter.statusActive') : t('admin.newsletter.statusUnsubscribed')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{new Date(s.subscribedAt).toLocaleDateString('fr-FR')}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDeleteSubscriber(s._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  const handleCreateQuote = async (e) => {
    e.preventDefault()
    try {
      const formData = {
        ...quoteForm,
        validityDate: quoteForm.validityDate || undefined,
      }
      await quoteAPI.create(formData)
      setShowQuoteModal(false)
      setQuoteForm({ projectId: '', clientId: '', title: 'Devis', items: [{ description: '', quantity: 1, unitPrice: 0 }], notes: '', validityDate: '', deliveryDelay: '', deposit: { type: 'percentage', value: 0 }, paymentMethod: '', revisionTerms: '', paymentTerms: '' })
      const res = await quoteAPI.getAll()
      setQuotes(res.data.quotes)
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    }
  }

  const handleUpdateQuoteStatus = async (id, status) => {
    try {
      await quoteAPI.update(id, { status })
      const res = await quoteAPI.getAll()
      setQuotes(res.data.quotes)
      if (selectedQuote?._id === id) setSelectedQuote((prev) => prev ? { ...prev, status } : prev)
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    }
  }

  const handleDeleteQuote = async (id) => {
    if (!confirm('Supprimer ce devis ?')) return
    await quoteAPI.delete(id)
    setSelectedQuote(null)
    const res = await quoteAPI.getAll()
    setQuotes(res.data.quotes)
  }

  const handleCreateInvoice = async (e) => {
    e.preventDefault()
    try {
      await invoiceAPI.create(invoiceForm)
      setShowInvoiceModal(false)
      setInvoiceForm({ projectId: '', clientId: '', quoteId: '', title: 'Facture', items: [{ description: '', quantity: 1, unitPrice: 0 }], amount: 0, dueDate: '', notes: '' })
      const res = await invoiceAPI.getAll()
      setInvoices(res.data.invoices)
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    }
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    try {
      await taskAPI.create(taskForm)
      setShowTaskModal(false)
      setTaskForm({ projectId: '', title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' })
      const res = await taskAPI.getAll()
      setTasks(res.data.tasks)
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    }
  }

  const handleUpdateTask = async (id, data) => {
    try {
      await taskAPI.update(id, data)
      const res = await taskAPI.getAll()
      setTasks(res.data.tasks)
      if (selectedTask?._id === id) setSelectedTask((prev) => prev ? { ...prev, ...data } : prev)
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    }
  }

  const handleDeleteTask = async (id) => {
    if (!confirm('Supprimer cette tâche ?')) return
    await taskAPI.delete(id)
    setSelectedTask(null)
    const res = await taskAPI.getAll()
    setTasks(res.data.tasks)
  }

  const handleCreatePayment = async (e) => {
    e.preventDefault()
    try {
      await paymentAPI.create(paymentForm)
      setShowPaymentModal(false)
      setPaymentForm({ invoiceId: '', amount: 0, method: 'card' })
      const [payRes, invRes] = await Promise.all([paymentAPI.getAll(), invoiceAPI.getAll()])
      setPayments(payRes.data.payments)
      setInvoices(invRes.data.invoices)
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    }
  }

  const renderAdminQuotes = () => {
    if (selectedQuote) return renderQuoteDetail()
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Devis</h1>
            <p className="text-sm text-gray-400 mt-1">{quotes.length} devis</p>
          </div>
          <button onClick={() => setShowQuoteModal(true)} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-all">
            <Plus className="w-4 h-4" /> Nouveau devis
          </button>
        </div>

        {showQuoteModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowQuoteModal(false)}>
            <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-3xl border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-semibold text-white mb-4">Nouveau devis</h2>
              <form onSubmit={handleCreateQuote} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Projet</label>
                    <select required value={quoteForm.projectId} onChange={(e) => {
                      const p = projects.find(pr => pr._id === e.target.value)
                      setQuoteForm({...quoteForm, projectId: e.target.value, clientId: p?.clientId?._id || ''})
                    }} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Sélectionner...</option>
                      {projects.map((p) => <option key={p._id} value={p._id}>{p.projectTitle}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Client</label>
                    <input readOnly value={clients.find(c => c._id === quoteForm.clientId)?.name || ''} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-gray-400 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Titre</label>
                    <input value={quoteForm.title} onChange={(e) => setQuoteForm({...quoteForm, title: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Date de validité</label>
                    <input type="date" value={quoteForm.validityDate} onChange={(e) => setQuoteForm({...quoteForm, validityDate: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Délai de livraison</label>
                    <input value={quoteForm.deliveryDelay} onChange={(e) => setQuoteForm({...quoteForm, deliveryDelay: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="ex: 7 jours, 3 semaines" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Mode de paiement</label>
                    <select value={quoteForm.paymentMethod} onChange={(e) => setQuoteForm({...quoteForm, paymentMethod: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Sélectionner...</option>
                      <option value="Virement bancaire">Virement bancaire</option>
                      <option value="Carte bancaire">Carte bancaire</option>
                      <option value="Mobile Money (Orange Money, Moov Money)">Mobile Money (Orange Money, Moov Money)</option>
                      <option value="Wave">Wave</option>
                      <option value="PayPal">PayPal</option>
                      <option value="Espèces">Espèces</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Acompte</label>
                    <div className="flex gap-2">
                      <select value={quoteForm.deposit.type} onChange={(e) => setQuoteForm({...quoteForm, deposit: { ...quoteForm.deposit, type: e.target.value }})} className="w-1/2 px-3 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                        <option value="percentage">%</option>
                        <option value="fixed">Montant fixe</option>
                      </select>
                      <input type="number" min="0" value={quoteForm.deposit.value} onChange={(e) => setQuoteForm({...quoteForm, deposit: { ...quoteForm.deposit, value: Number(e.target.value) }})} className="w-1/2 px-3 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="Montant" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Conditions de révision</label>
                    <input value={quoteForm.revisionTerms} onChange={(e) => setQuoteForm({...quoteForm, revisionTerms: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="ex: 2 révisions incluses" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Lignes du devis</label>
                  {quoteForm.items.map((item, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input placeholder="Description" value={item.description} onChange={(e) => {
                        const items = [...quoteForm.items]
                        items[i].description = e.target.value
                        setQuoteForm({...quoteForm, items})
                      }} className="flex-1 px-3 py-2 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
                      <input type="number" min="1" value={item.quantity} onChange={(e) => {
                        const items = [...quoteForm.items]
                        items[i].quantity = Number(e.target.value)
                        setQuoteForm({...quoteForm, items})
                      }} className="w-16 px-3 py-2 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm text-center" />
                      <input type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => {
                        const items = [...quoteForm.items]
                        items[i].unitPrice = Number(e.target.value)
                        setQuoteForm({...quoteForm, items})
                      }} className="w-24 px-3 py-2 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm text-right" placeholder="Prix" />
                      {quoteForm.items.length > 1 && (
                        <button type="button" onClick={() => setQuoteForm({...quoteForm, items: quoteForm.items.filter((_, j) => j !== i)})} className="text-red-400 px-2">×</button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => setQuoteForm({...quoteForm, items: [...quoteForm.items, { description: '', quantity: 1, unitPrice: 0 }]})} className="text-xs text-blue-400 hover:text-blue-300">+ Ajouter une ligne</button>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
                  <textarea value={quoteForm.notes} onChange={(e) => setQuoteForm({...quoteForm, notes: e.target.value})} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Conditions de paiement</label>
                  <textarea value={quoteForm.paymentTerms} onChange={(e) => setQuoteForm({...quoteForm, paymentTerms: e.target.value})} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm resize-none" placeholder="ex: 50% à la commande, 50% à la livraison" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowQuoteModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                  <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">Créer le devis</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {quotes.length === 0 ? (
          <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
            <FileText className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">Aucun devis</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {quotes.map((q) => (
              <div key={q._id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition cursor-pointer" onClick={() => setSelectedQuote(q)}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">{q.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                        q.status === 'draft' ? 'border-gray-600 text-gray-400' :
                        q.status === 'sent' ? 'border-blue-600 text-blue-400' :
                        q.status === 'accepted' ? 'border-emerald-600 text-emerald-400' :
                        q.status === 'expired' ? 'border-orange-600 text-orange-400' :
                        'border-red-600 text-red-400'
                      }`}>{q.status === 'expired' ? 'Expiré' : q.status === 'accepted' ? 'Accepté' : q.status === 'rejected' ? 'Refusé' : q.status === 'sent' ? 'Envoyé' : 'Brouillon'}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{q.projectId?.projectTitle} · {q.clientId?.name}</p>
                  </div>
                  <span className="text-sm font-semibold text-white">{q.total.toFixed(2)} €</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const handleConvertToInvoice = async (quoteId) => {
    try {
      await quoteAPI.convertToInvoice(quoteId)
      alert('Facture créée avec succès !')
      setSelectedQuote(null)
      loadData()
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la conversion.')
    }
  }

  const handleDownloadPdf = async (id) => {
    try {
      const res = await quoteAPI.downloadPdf(id)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `devis-${id}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch {
      alert('Erreur lors du téléchargement du PDF.')
    }
  }

  const renderQuoteDetail = () => {
    const q = selectedQuote
    if (!q) return null
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button onClick={() => setSelectedQuote(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" /> Retour
          </button>
          <div className="flex items-center gap-2">
            <select value={q.status} onChange={(e) => handleUpdateQuoteStatus(q._id, e.target.value)} className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-800 text-white text-sm">
              <option value="draft">Brouillon</option>
              <option value="sent">Envoyé</option>
              <option value="accepted">Accepté</option>
              <option value="rejected">Refusé</option>
              <option value="expired">Expiré</option>
            </select>
            <button onClick={() => handleDownloadPdf(q._id)} className="text-blue-400 hover:text-blue-300 p-1.5 rounded-lg hover:bg-blue-500/10 transition" title="Télécharger PDF"><Download className="w-4 h-4" /></button>
            {q.status === 'accepted' && (
              <button onClick={() => handleConvertToInvoice(q._id)} className="text-emerald-400 hover:text-emerald-300 p-1.5 rounded-lg hover:bg-emerald-500/10 transition" title="Convertir en facture"><Receipt className="w-4 h-4" /></button>
            )}
            <button onClick={() => handleDeleteQuote(q._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Devis {q.number}</span>
              <h2 className="text-xl font-semibold text-white mt-0.5">{q.title}</h2>
              <p className="text-sm text-gray-400 mt-1">{q.clientId?.name} · {q.projectId?.projectTitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="bg-gray-800 rounded-xl p-3">
              <span className="text-xs text-gray-400">Validité</span>
              <p className="text-sm font-semibold text-white mt-0.5">{q.validityDate ? new Date(q.validityDate).toLocaleDateString('fr-FR') : 'N/A'}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <span className="text-xs text-gray-400">Délai de livraison</span>
              <p className="text-sm font-semibold text-white mt-0.5">{q.deliveryDelay || 'N/A'}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <span className="text-xs text-gray-400">Acompte</span>
              <p className="text-sm font-semibold text-white mt-0.5">
                {q.deposit?.value > 0
                  ? (q.deposit.type === 'percentage' ? `${q.deposit.value}%` : `${q.deposit.value.toFixed(2)} €`)
                  : 'N/A'}
              </p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <span className="text-xs text-gray-400">Mode de paiement</span>
              <p className="text-sm font-semibold text-white mt-0.5">{q.paymentMethod || 'N/A'}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-3">
              <span className="text-xs text-gray-400">Révisions</span>
              <p className="text-sm font-semibold text-white mt-0.5">{q.revisionTerms || 'N/A'}</p>
            </div>
            {q.paymentTerms && (
              <div className="bg-gray-800 rounded-xl p-3">
                <span className="text-xs text-gray-400">Conditions de paiement</span>
                <p className="text-sm font-semibold text-white mt-0.5">{q.paymentTerms}</p>
              </div>
            )}
          </div>

          {q.notes && <p className="text-sm text-gray-400 bg-gray-800 rounded-xl p-4">{q.notes}</p>}
          <div className="bg-gray-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-700"><th className="text-left px-4 py-3 text-gray-400">Description</th><th className="text-center px-4 py-3 text-gray-400">Qté</th><th className="text-right px-4 py-3 text-gray-400">Prix unitaire</th><th className="text-right px-4 py-3 text-gray-400">Total</th></tr></thead>
              <tbody className="divide-y divide-gray-700">
                {q.items.map((item, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 text-gray-200">{item.description}</td>
                    <td className="px-4 py-3 text-center text-gray-400">{item.quantity}</td>
                    <td className="px-4 py-3 text-right text-gray-400">{item.unitPrice.toFixed(2)} €</td>
                    <td className="px-4 py-3 text-right font-semibold text-white">{(item.quantity * item.unitPrice).toFixed(2)} €</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="border-t border-gray-700 bg-gray-700/50"><td colSpan={3} className="px-4 py-3 text-right font-semibold text-gray-300">Total</td><td className="px-4 py-3 text-right font-bold text-white">{q.total.toFixed(2)} €</td></tr></tfoot>
            </table>
          </div>
        </div>
      </div>
    )
  }

  const renderAdminInvoices = () => {
    if (selectedInvoice) return renderInvoiceDetail()
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Factures</h1>
            <p className="text-sm text-gray-400 mt-1">{invoices.length} facture{invoices.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowInvoiceModal(true)} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-all">
            <Plus className="w-4 h-4" /> Nouvelle facture
          </button>
        </div>

        {showInvoiceModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowInvoiceModal(false)}>
            <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-2xl border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-semibold text-white mb-4">Nouvelle facture</h2>
              <form onSubmit={handleCreateInvoice} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Projet</label>
                    <select required value={invoiceForm.projectId} onChange={(e) => {
                      const p = projects.find(pr => pr._id === e.target.value)
                      setInvoiceForm({...invoiceForm, projectId: e.target.value, clientId: p?.clientId?._id || ''})
                    }} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Sélectionner...</option>
                      {projects.map((p) => <option key={p._id} value={p._id}>{p.projectTitle}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Client</label>
                    <input readOnly value={clients.find(c => c._id === invoiceForm.clientId)?.name || ''} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-gray-400 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Titre</label>
                  <input value={invoiceForm.title} onChange={(e) => setInvoiceForm({...invoiceForm, title: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Montant (€)</label>
                    <input type="number" required min="0" step="0.01" value={invoiceForm.amount} onChange={(e) => setInvoiceForm({...invoiceForm, amount: Number(e.target.value)})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Date d'échéance</label>
                    <input type="date" required value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm({...invoiceForm, dueDate: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Associer à un devis (optionnel)</label>
                  <select value={invoiceForm.quoteId} onChange={(e) => setInvoiceForm({...invoiceForm, quoteId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                    <option value="">Aucun</option>
                    {quotes.filter(q => q.status === 'accepted').map((q) => <option key={q._id} value={q._id}>{q.title} - {q.total.toFixed(2)} €</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
                  <textarea value={invoiceForm.notes} onChange={(e) => setInvoiceForm({...invoiceForm, notes: e.target.value})} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowInvoiceModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                  <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">Créer la facture</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {invoices.length === 0 ? (
          <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
            <Receipt className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">Aucune facture</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {invoices.map((inv) => (
              <div key={inv._id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition cursor-pointer" onClick={() => setSelectedInvoice(inv)}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">{inv.number || inv.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                        inv.status === 'paid' ? 'border-emerald-600 text-emerald-400' :
                        inv.status === 'unpaid' ? 'border-amber-600 text-amber-400' :
                        inv.status === 'overdue' ? 'border-red-600 text-red-400' :
                        'border-gray-600 text-gray-400'
                      }`}>{inv.status}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{inv.clientId?.name} · Échéance: {new Date(inv.dueDate).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <span className="text-sm font-semibold text-white">{inv.amount.toFixed(2)} €</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const renderInvoiceDetail = () => {
    const inv = selectedInvoice
    if (!inv) return null
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button onClick={() => setSelectedInvoice(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" /> Retour
          </button>
          <div className="flex items-center gap-2">
            <select value={inv.status} onChange={(e) => invoiceAPI.updateStatus(inv._id, e.target.value).then(() => { loadData(); setSelectedInvoice((prev) => prev ? { ...prev, status: e.target.value } : prev) })} className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-800 text-white text-sm">
              <option value="unpaid">Impayée</option>
              <option value="paid">Payée</option>
              <option value="overdue">En retard</option>
              <option value="cancelled">Annulée</option>
            </select>
            <button onClick={() => invoiceAPI.delete(inv._id).then(() => { setSelectedInvoice(null); loadData() })} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex items-start justify-between mb-6">
            <div>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{inv.number}</span>
              <h2 className="text-xl font-semibold text-white mt-0.5">{inv.title}</h2>
              <p className="text-sm text-gray-400 mt-1">{inv.clientId?.name} · {inv.projectId?.projectTitle}</p>
            </div>
            <span className="text-2xl font-bold text-white">{inv.amount.toFixed(2)} €</span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Statut</span><p className="text-white font-medium mt-1 capitalize">{inv.status}</p></div>
            <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Échéance</span><p className="text-white font-medium mt-1">{new Date(inv.dueDate).toLocaleDateString('fr-FR')}</p></div>
            {inv.paidAt && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Payée le</span><p className="text-white font-medium mt-1">{new Date(inv.paidAt).toLocaleDateString('fr-FR')}</p></div>}
            {inv.quoteId && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Devis associé</span><p className="text-white font-medium mt-1">{inv.quoteId.title}</p></div>}
          </div>
          {inv.notes && <p className="text-sm text-gray-400 bg-gray-800 rounded-xl p-4 mt-4">{inv.notes}</p>}
        </div>
      </div>
    )
  }

  const renderAdminPayments = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Paiements</h1>
          <p className="text-sm text-gray-400 mt-1">{payments.length} paiement{payments.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowPaymentModal(true)} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-all">
          <Plus className="w-4 h-4" /> Enregistrer un paiement
        </button>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowPaymentModal(false)}>
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md border border-gray-800" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-4">Enregistrer un paiement</h2>
            <form onSubmit={handleCreatePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Facture</label>
                <select required value={paymentForm.invoiceId} onChange={(e) => {
                  const inv = invoices.find(i => i._id === e.target.value)
                  setPaymentForm({...paymentForm, invoiceId: e.target.value, amount: inv?.amount || 0})
                }} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                  <option value="">Sélectionner...</option>
                  {invoices.filter(i => i.status !== 'paid').map((inv) => <option key={inv._id} value={inv._id}>{inv.number || inv.title} - {inv.amount.toFixed(2)} €</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Montant (€)</label>
                <input type="number" required min="0" step="0.01" value={paymentForm.amount} onChange={(e) => setPaymentForm({...paymentForm, amount: Number(e.target.value)})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Méthode</label>
                <select value={paymentForm.method} onChange={(e) => setPaymentForm({...paymentForm, method: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                  <option value="card">Carte bancaire</option>
                  <option value="transfer">Virement</option>
                  <option value="cash">Espèces</option>
                  <option value="other">Autre</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowPaymentModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">Valider</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {payments.length === 0 ? (
        <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
          <DollarSign className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Aucun paiement</p>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-800"><th className="text-left px-6 py-3 text-gray-400">Facture</th><th className="text-left px-6 py-3 text-gray-400">Client</th><th className="text-left px-6 py-3 text-gray-400">Méthode</th><th className="text-right px-6 py-3 text-gray-400">Montant</th><th className="text-left px-6 py-3 text-gray-400">Statut</th><th className="text-left px-6 py-3 text-gray-400">Date</th></tr></thead>
              <tbody className="divide-y divide-gray-800">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-800/50 transition">
                    <td className="px-6 py-4 text-white">{p.invoiceId?.number || 'N/A'}</td>
                    <td className="px-6 py-4 text-gray-400">{p.clientId?.name}</td>
                    <td className="px-6 py-4 text-gray-400 capitalize">{p.method}</td>
                    <td className="px-6 py-4 text-right text-white font-medium">{p.amount.toFixed(2)} €</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        p.status === 'succeeded' ? 'bg-emerald-500/10 text-emerald-400' :
                        p.status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-red-500/10 text-red-400'
                      }`}>{p.status}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-400">{new Date(p.createdAt).toLocaleDateString('fr-FR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )

  const renderAdminTasks = () => {
    const filteredTasks = taskFilter ? tasks.filter((t) => t.status === taskFilter) : tasks
    const todoTasks = tasks.filter((t) => t.status === 'todo').length
    const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length
    const doneTasks = tasks.filter((t) => t.status === 'done').length

    if (selectedTask) {
      const t = selectedTask
      return (
        <div className="space-y-6">
          <button onClick={() => setSelectedTask(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" /> Retour aux tâches
          </button>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">{t.title}</h2>
                <p className="text-sm text-gray-400 mt-0.5">{t.projectId?.projectTitle || 'Sans projet'}</p>
              </div>
              <div className="flex items-center gap-2">
                <select value={t.status} onChange={(e) => handleUpdateTask(t._id, { status: e.target.value })} className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-800 text-white text-sm">
                  <option value="todo">À faire</option>
                  <option value="in_progress">En cours</option>
                  <option value="done">Terminé</option>
                </select>
                <button onClick={() => handleDeleteTask(t._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            {t.description && <p className="text-sm text-gray-300 bg-gray-800 rounded-xl p-4">{t.description}</p>}
            <div className="grid grid-cols-2 gap-4 text-sm">
              {t.assignedTo && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Assigné à</span><p className="text-white font-medium mt-1">{t.assignedTo}</p></div>}
              {t.priority && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Priorité</span><p className="text-white font-medium mt-1 capitalize">{t.priority}</p></div>}
              {t.dueDate && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Échéance</span><p className="text-white font-medium mt-1">{new Date(t.dueDate).toLocaleDateString('fr-FR')}</p></div>}
            </div>
            {t.checklist && t.checklist.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Checklist</h3>
                <div className="space-y-2">
                  {t.checklist.map((item, i) => (
                    <label key={i} className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                      <input type="checkbox" checked={item.done} onChange={() => {
                        const checklist = [...t.checklist]
                        checklist[i] = { ...checklist[i], done: !checklist[i].done }
                        handleUpdateTask(t._id, { checklist })
                      }} className="rounded border-gray-600" />
                      {item.done ? <span className="line-through text-gray-500">{item.text}</span> : item.text}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Tâches</h1>
            <p className="text-sm text-gray-400 mt-1">{tasks.length} tâche{tasks.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowTaskModal(true)} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-all">
            <Plus className="w-4 h-4" /> Nouvelle tâche
          </button>
        </div>

        {showTaskModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowTaskModal(false)}>
            <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg border border-gray-800" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-semibold text-white mb-4">Nouvelle tâche</h2>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Titre *</label>
                  <input required value={taskForm.title} onChange={(e) => setTaskForm({...taskForm, title: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="Titre de la tâche" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                  <textarea value={taskForm.description} onChange={(e) => setTaskForm({...taskForm, description: e.target.value})} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Assigné à</label>
                    <input value={taskForm.assignedTo} onChange={(e) => setTaskForm({...taskForm, assignedTo: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="Nom" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Priorité</label>
                    <select value={taskForm.priority} onChange={(e) => setTaskForm({...taskForm, priority: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="low">Basse</option>
                      <option value="medium">Moyenne</option>
                      <option value="high">Haute</option>
                      <option value="urgent">Urgente</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Projet lié</label>
                    <select value={taskForm.projectId} onChange={(e) => setTaskForm({...taskForm, projectId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Aucun</option>
                      {projects.map((p) => <option key={p._id} value={p._id}>{p.projectTitle}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Échéance</label>
                    <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({...taskForm, dueDate: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowTaskModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                  <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">Créer</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4">
          {['', 'todo', 'in_progress', 'done'].map((s) => (
            <button key={s} onClick={() => setTaskFilter(s)} className={`text-sm px-3 py-1.5 rounded-lg transition ${taskFilter === s ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
              {s === '' ? `Toutes (${tasks.length})` : s === 'todo' ? `À faire (${todoTasks})` : s === 'in_progress' ? `En cours (${inProgressTasks})` : `Terminé (${doneTasks})`}
            </button>
          ))}
        </div>

        {filteredTasks.length === 0 ? (
          <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
            <CheckSquare className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">Aucune tâche</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredTasks.map((t) => (
              <div key={t._id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition cursor-pointer" onClick={() => setSelectedTask(t)}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button onClick={(e) => { e.stopPropagation(); handleUpdateTask(t._id, { status: t.status === 'done' ? 'todo' : 'done' }) }} className="mt-0.5 shrink-0">
                      {t.status === 'done' ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-gray-600" />}
                    </button>
                    <div>
                      <p className={`text-sm font-medium ${t.status === 'done' ? 'text-gray-500 line-through' : 'text-white'}`}>{t.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {t.priority && <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${t.priority === 'urgent' ? 'bg-red-500/10 text-red-400' : t.priority === 'high' ? 'bg-amber-500/10 text-amber-400' : 'bg-gray-800 text-gray-500'}`}>{t.priority}</span>}
                        {t.assignedTo && <span className="text-xs text-gray-500">{t.assignedTo}</span>}
                        {t.projectId?.projectTitle && <span className="text-xs text-gray-600">{t.projectId.projectTitle}</span>}
                      </div>
                    </div>
                  </div>
                  {t.dueDate && <span className="text-xs text-gray-500 shrink-0">{new Date(t.dueDate).toLocaleDateString('fr-FR')}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const renderAdminContracts = () => {
    if (selectedContract) {
      const c = selectedContract
      return (
        <div className="space-y-6">
          <button onClick={() => setSelectedContract(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" /> Retour aux contrats
          </button>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{c.contractType}</span>
                <h2 className="text-xl font-semibold text-white mt-0.5">{c.title}</h2>
                <p className="text-sm text-gray-400 mt-1">{c.clientId?.name} · {c.projectId?.projectTitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                  c.status === 'signed' ? 'border-emerald-600 text-emerald-400' :
                  c.status === 'pending' ? 'border-amber-600 text-amber-400' :
                  c.status === 'draft' ? 'border-gray-600 text-gray-400' :
                  'border-red-600 text-red-400'
                }`}>{c.status}</span>
              </div>
            </div>
            {c.description && <p className="text-sm text-gray-300 bg-gray-800 rounded-xl p-4">{c.description}</p>}
            {c.terms && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Conditions</h3>
                <p className="text-sm text-gray-300 bg-gray-800 rounded-xl p-4 whitespace-pre-wrap">{c.terms}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 text-sm">
              {c.signatureUrl && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Signature</span><p className="text-white font-medium mt-1">Signé</p></div>}
              {c.signedAt && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Signé le</span><p className="text-white font-medium mt-1">{new Date(c.signedAt).toLocaleDateString('fr-FR')}</p></div>}
              <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Type</span><p className="text-white font-medium mt-1 capitalize">{c.contractType}</p></div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Contrats</h1>
            <p className="text-sm text-gray-400 mt-1">{contracts.length} contrat{contracts.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowContractModal(true)} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-all">
            <Plus className="w-4 h-4" /> Nouveau contrat
          </button>
        </div>

        {showContractModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowContractModal(false)}>
            <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-semibold text-white mb-4">Nouveau contrat</h2>
              <form onSubmit={async (e) => {
                e.preventDefault()
                try {
                  await contractAPI.create(contractForm)
                  setShowContractModal(false)
                  setContractForm({ clientId: '', projectId: '', title: '', contractType: 'service', description: '', terms: '' })
                  const res = await contractAPI.getAll()
                  setContracts(res.data.contracts || [])
                } catch (err) {
                  alert(err.response?.data?.message || 'Erreur')
                }
              }} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Client</label>
                    <select required value={contractForm.clientId} onChange={(e) => setContractForm({...contractForm, clientId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Sélectionner...</option>
                      {clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Projet</label>
                    <select required value={contractForm.projectId} onChange={(e) => setContractForm({...contractForm, projectId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Sélectionner...</option>
                      {projects.map((p) => <option key={p._id} value={p._id}>{p.projectTitle}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Titre</label>
                  <input required value={contractForm.title} onChange={(e) => setContractForm({...contractForm, title: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="Titre du contrat" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Type</label>
                  <select value={contractForm.contractType} onChange={(e) => setContractForm({...contractForm, contractType: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                    <option value="service">Service</option>
                    <option value="development">Développement</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                  <textarea value={contractForm.description} onChange={(e) => setContractForm({...contractForm, description: e.target.value})} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Conditions</label>
                  <textarea value={contractForm.terms} onChange={(e) => setContractForm({...contractForm, terms: e.target.value})} rows={4} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowContractModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                  <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">Créer</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {contracts.length === 0 ? (
          <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
            <FileText className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">Aucun contrat</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {contracts.map((c) => (
              <div key={c._id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-700 transition cursor-pointer" onClick={() => setSelectedContract(c)}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">{c.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                        c.status === 'signed' ? 'border-emerald-600 text-emerald-400' :
                        c.status === 'pending' ? 'border-amber-600 text-amber-400' :
                        c.status === 'draft' ? 'border-gray-600 text-gray-400' :
                        'border-red-600 text-red-400'
                      }`}>{c.status || 'draft'}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{c.clientId?.name} · {c.projectId?.projectTitle} · {c.contractType}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const renderAdminDocuments = () => {
    if (selectedDocument) {
      const d = selectedDocument
      return (
        <div className="space-y-6">
          <button onClick={() => setSelectedDocument(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" /> Retour aux documents
          </button>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{d.type}</span>
                <h2 className="text-xl font-semibold text-white mt-0.5">{d.name}</h2>
                <p className="text-sm text-gray-400 mt-1">{d.clientId?.name} · {d.projectId?.projectTitle}</p>
              </div>
            </div>
            {d.description && <p className="text-sm text-gray-300 bg-gray-800 rounded-xl p-4">{d.description}</p>}
            {d.fileUrl && (
              <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 bg-gray-800 rounded-xl px-4 py-2.5 w-fit">
                <ExternalLink className="w-4 h-4" /> Voir le document
              </a>
            )}
          </div>
        </div>
      )
    }

    const groupedDocs = documents.reduce((acc, d) => {
      const type = d.type || 'other'
      if (!acc[type]) acc[type] = []
      acc[type].push(d)
      return acc
    }, {})

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-white">Documents</h1>
            <p className="text-sm text-gray-400 mt-1">{documents.length} document{documents.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowDocumentModal(true)} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-all">
            <Plus className="w-4 h-4" /> Ajouter un document
          </button>
        </div>

        {showDocumentModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowDocumentModal(false)}>
            <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-semibold text-white mb-4">Nouveau document</h2>
              <form onSubmit={async (e) => {
                e.preventDefault()
                try {
                  await documentAPI.create(documentForm)
                  setShowDocumentModal(false)
                  setDocumentForm({ clientId: '', projectId: '', name: '', type: 'contract', description: '', fileUrl: '' })
                  const res = await documentAPI.getAll()
                  setDocuments(res.data.documents || [])
                } catch (err) {
                  alert(err.response?.data?.message || 'Erreur')
                }
              }} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Client</label>
                    <select required value={documentForm.clientId} onChange={(e) => setDocumentForm({...documentForm, clientId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Sélectionner...</option>
                      {clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Projet</label>
                    <select required value={documentForm.projectId} onChange={(e) => setDocumentForm({...documentForm, projectId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                      <option value="">Sélectionner...</option>
                      {projects.map((p) => <option key={p._id} value={p._id}>{p.projectTitle}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Nom</label>
                  <input required value={documentForm.name} onChange={(e) => setDocumentForm({...documentForm, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="Nom du document" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Type</label>
                  <select value={documentForm.type} onChange={(e) => setDocumentForm({...documentForm, type: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm">
                    <option value="contract">Contrat</option>
                    <option value="invoice">Facture</option>
                    <option value="report">Rapport</option>
                    <option value="guide">Guide</option>
                    <option value="legal">Juridique</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                  <textarea value={documentForm.description} onChange={(e) => setDocumentForm({...documentForm, description: e.target.value})} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">URL du fichier</label>
                  <input value={documentForm.fileUrl} onChange={(e) => setDocumentForm({...documentForm, fileUrl: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm" placeholder="https://..." />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowDocumentModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                  <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">Ajouter</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {documents.length === 0 ? (
          <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
            <FileText className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">Aucun document</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedDocs).map(([type, docs]) => (
              <div key={type}>
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 capitalize">{type}</h2>
                <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-800">
                          <th className="text-left px-6 py-3 text-gray-400 font-medium">Nom</th>
                          <th className="text-left px-6 py-3 text-gray-400 font-medium">Client</th>
                          <th className="text-left px-6 py-3 text-gray-400 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800">
                        {docs.map((d) => (
                          <tr key={d._id} className="hover:bg-gray-800/50 transition cursor-pointer" onClick={() => setSelectedDocument(d)}>
                            <td className="px-6 py-4 text-white font-medium">{d.name}</td>
                            <td className="px-6 py-4 text-gray-400">{d.clientId?.name}</td>
                            <td className="px-6 py-4">
                              {d.fileUrl && (
                                <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                                  <ExternalLink className="w-3 h-3" /> Voir
                                </a>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const renderAdminPartners = () => {
    if (selectedPartner) {
      const p = selectedPartner
      return (
        <div className="space-y-6">
          <button onClick={() => setSelectedPartner(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" /> Retour aux partenaires
          </button>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{p.type}</span>
                <h2 className="text-xl font-semibold text-white mt-0.5">{p.companyName || p.name}</h2>
                <p className="text-sm text-gray-400 mt-1">{p.contactName} · {p.email}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                p.status === 'approved' ? 'border-emerald-600 text-emerald-400' :
                p.status === 'pending' ? 'border-amber-600 text-amber-400' :
                'border-red-600 text-red-400'
              }`}>{p.status}</span>
            </div>
            {p.description && <p className="text-sm text-gray-300 bg-gray-800 rounded-xl p-4">{p.description}</p>}
            <div className="grid grid-cols-2 gap-4 text-sm">
              {p.companyName && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Société</span><p className="text-white font-medium mt-1">{p.companyName}</p></div>}
              {p.contactName && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Contact</span><p className="text-white font-medium mt-1">{p.contactName}</p></div>}
              {p.email && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Email</span><p className="text-white font-medium mt-1">{p.email}</p></div>}
              {p.phone && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Téléphone</span><p className="text-white font-medium mt-1">{p.phone}</p></div>}
              {p.type && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Type</span><p className="text-white font-medium mt-1 capitalize">{p.type}</p></div>}
              {p.specialty && <div className="bg-gray-800 rounded-xl p-4"><span className="text-gray-400">Spécialité</span><p className="text-white font-medium mt-1">{p.specialty}</p></div>}
            </div>
            <div className="flex gap-2 pt-2">
              {p.status !== 'approved' && (
                <button onClick={async () => {
                  if (!confirm('Un compte utilisateur sera créé pour ce partenaire. Continuer ?')) return
                  try {
                    const res = await partnerAPI.update(p._id, { status: 'approved' })
                    setPartners(partners.map(p2 => p2._id === p._id ? res.data.partner : p2))
                    setSelectedPartner(res.data.partner)
                  } catch (err) {
                    alert(err.response?.data?.message || 'Erreur')
                  }
                }} className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-all">
                  <CheckCircle className="w-4 h-4" /> Approuver
                </button>
              )}
              {p.status !== 'rejected' && (
                <button onClick={async () => {
                  try {
                    const res = await partnerAPI.update(p._id, { status: 'rejected' })
                    setPartners(partners.map(p2 => p2._id === p._id ? res.data.partner : p2))
                    setSelectedPartner(res.data.partner)
                  } catch (err) {
                    alert(err.response?.data?.message || 'Erreur')
                  }
                }} className="inline-flex items-center gap-2 border border-red-600 text-red-400 px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-500/10 transition-all">
                  <Trash2 className="w-4 h-4" /> Rejeter
                </button>
              )}
            </div>
          </div>
        </div>
      )
    }

    const pendingCount = partners.filter(p => p.status === 'pending').length
    const approvedCount = partners.filter(p => p.status === 'approved').length

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Partenaires</h1>
          <p className="text-sm text-gray-400 mt-1">{partners.length} partenaire{partners.length !== 1 ? 's' : ''}</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <p className="text-2xl font-semibold text-white">{partners.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">Total</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <p className="text-2xl font-semibold text-amber-400">{pendingCount}</p>
            <p className="text-xs text-gray-400 mt-0.5">En attente</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <p className="text-2xl font-semibold text-emerald-400">{approvedCount}</p>
            <p className="text-xs text-gray-400 mt-0.5">Approuvés</p>
          </div>
        </div>

        {partners.length === 0 ? (
          <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
            <Handshake className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">Aucune demande de partenariat</p>
          </div>
        ) : (
          <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left px-6 py-3 text-gray-400 font-medium">Société</th>
                    <th className="text-left px-6 py-3 text-gray-400 font-medium">Contact</th>
                    <th className="text-left px-6 py-3 text-gray-400 font-medium">Email</th>
                    <th className="text-left px-6 py-3 text-gray-400 font-medium">Type</th>
                    <th className="text-left px-6 py-3 text-gray-400 font-medium">Spécialité</th>
                    <th className="text-left px-6 py-3 text-gray-400 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {partners.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-800/50 transition cursor-pointer" onClick={() => setSelectedPartner(p)}>
                      <td className="px-6 py-4 text-white font-medium">{p.companyName || p.name || '-'}</td>
                      <td className="px-6 py-4 text-gray-400">{p.contactName || '-'}</td>
                      <td className="px-6 py-4 text-gray-400">{p.email || '-'}</td>
                      <td className="px-6 py-4 text-gray-400 capitalize">{p.type || '-'}</td>
                      <td className="px-6 py-4 text-gray-400">{p.specialty || '-'}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          p.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                          p.status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                          'bg-red-500/10 text-red-400'
                        }`}>{p.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderDeliverables = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Livrables</h1>
          <p className="text-sm text-gray-400 mt-1">Gérez les livrables et fichiers de projet.</p>
        </div>
      </div>

      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Sélectionner un projet</label>
          <div className="flex gap-3">
            <select
              value={deliverableProject?._id || ''}
              onChange={(e) => {
                const p = projects.find((pr) => pr._id === e.target.value)
                setDeliverableProject(p || null)
                setDeliverableForm((prev) => ({ ...prev, projectId: e.target.value }))
                handleLoadDeliverables(e.target.value)
              }}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="">Choisir un projet...</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectTitle || p.name} — {p.clientId?.name || 'Client inconnu'}
                </option>
              ))}
            </select>
            {deliverableProject && (
              <button
                onClick={() => handleMarkDelivered(deliverableProject._id)}
                disabled={deliverableProject.status === 'completed'}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg hover:shadow-emerald-500/25"
              >
                <CheckCircle className="w-4 h-4" />
                {deliverableProject.status === 'completed' ? 'Déjà livré' : 'Marquer livré'}
              </button>
            )}
          </div>
        </div>
      </div>

      {!deliverableProject ? (
        <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
          <Package className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Sélectionnez un projet pour voir ses livrables.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">{deliverableProject.projectTitle || deliverableProject.name}</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {deliverableProject.clientId?.name}
                {deliverableProject.urgency ? ` · Urgence : ${deliverableProject.urgency}` : ''}
              </p>
            </div>
            <button
              onClick={() => setShowAddDeliverable(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all active:scale-[0.98]"
            >
              <Upload className="w-4 h-4" /> Ajouter un livrable
            </button>
          </div>

          {showAddDeliverable && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAddDeliverable(false)}>
              <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-lg font-semibold text-white mb-4">Nouveau livrable</h2>
                <form onSubmit={handleDeliverableCreate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Nom du livrable</label>
                    <input required value={deliverableForm.name} onChange={(e) => setDeliverableForm({...deliverableForm, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="Ex: Logo final, Site web v1, etc." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Type</label>
                    <select value={deliverableForm.type} onChange={(e) => setDeliverableForm({...deliverableForm, type: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                      <option value="file">Fichier</option>
                      <option value="image">Image</option>
                      <option value="link">Lien</option>
                    </select>
                  </div>
                  {deliverableForm.type === 'link' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">URL</label>
                      <input required value={deliverableForm.url} onChange={(e) => setDeliverableForm({...deliverableForm, url: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="https://..." />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Fichier</label>
                      <input type="file" required onChange={(e) => setDeliverableForm({...deliverableForm, file: e.target.files[0]})} className="text-sm text-gray-400 file:mr-3 file:px-4 file:py-2 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gray-800 file:text-white hover:file:bg-gray-700 w-full" />
                    </div>
                  )}
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setShowAddDeliverable(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition">Annuler</button>
                    <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition">Créer le livrable</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {deliverables.length === 0 ? (
            <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
              <FileText className="w-12 h-12 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400 text-sm">Aucun livrable pour ce projet.</p>
            </div>
          ) : (
            <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left px-6 py-3 text-gray-400 font-medium">Nom</th>
                      <th className="text-left px-6 py-3 text-gray-400 font-medium">Type</th>
                      <th className="text-left px-6 py-3 text-gray-400 font-medium">Taille</th>
                      <th className="text-left px-6 py-3 text-gray-400 font-medium">Date</th>
                      <th className="text-right px-6 py-3 text-gray-400 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {deliverables.map((d) => (
                      <tr key={d._id} className="hover:bg-gray-800/50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {d.type === 'image' ? <Image className="w-4 h-4 text-blue-400" /> : d.type === 'link' ? <Globe className="w-4 h-4 text-cyan-400" /> : <FileText className="w-4 h-4 text-gray-400" />}
                            <span className="text-white font-medium">{d.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-400 capitalize">{d.type}</td>
                        <td className="px-6 py-4 text-gray-400">{d.size || '-'}</td>
                        <td className="px-6 py-4 text-gray-400">{d.date || '-'}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {d.filePath && (
                              <a href={`${import.meta.env.VITE_API_URL || '/api'}/deliverables/download/${d._id}`} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-400 p-1.5 rounded-lg hover:bg-gray-800 transition">
                                <Download className="w-4 h-4" />
                              </a>
                            )}
                            {d.url && (
                              <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-cyan-400 p-1.5 rounded-lg hover:bg-gray-800 transition">
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            <button onClick={() => handleDeleteDeliverable(d._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )

  const renderCollaborators = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Collaborateurs</h1>
          <p className="text-sm text-gray-400 mt-1">{collaborators.length} collaborateur{collaborators.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => {
            setCollaboratorForm({ name: '', email: '', password: '', phone: '' })
            setShowCollaboratorModal(true)
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" /> Ajouter un collaborateur
        </button>
      </div>

      {showCollaboratorModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowCollaboratorModal(false)}>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 w-full max-w-md space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white">Nouveau collaborateur</h2>
            <input
              type="text" placeholder="Nom"
              value={collaboratorForm.name}
              onChange={(e) => setCollaboratorForm({ ...collaboratorForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <input
              type="email" placeholder="Email"
              value={collaboratorForm.email}
              onChange={(e) => setCollaboratorForm({ ...collaboratorForm, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <input
              type="password" placeholder="Mot de passe"
              value={collaboratorForm.password}
              onChange={(e) => setCollaboratorForm({ ...collaboratorForm, password: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <input
              type="text" placeholder="Téléphone"
              value={collaboratorForm.phone}
              onChange={(e) => setCollaboratorForm({ ...collaboratorForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowCollaboratorModal(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 transition"
              >
                Annuler
              </button>
              <button
                onClick={async () => {
                  if (!collaboratorForm.name || !collaboratorForm.email || !collaboratorForm.password) return alert('Nom, email et mot de passe requis.')
                  try {
                    await adminAPI.createCollaborator(collaboratorForm)
                    setShowCollaboratorModal(false)
                    const res = await adminAPI.getCollaborators()
                    setCollaborators(res.data.collaborators || [])
                  } catch (err) {
                    alert(err.response?.data?.message || 'Erreur lors de la création.')
                  }
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-medium hover:shadow-lg transition"
              >
                Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {collaborators.length === 0 ? (
        <div className="bg-gray-900 rounded-xl p-12 text-center border border-gray-800">
          <Users className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Aucun collaborateur pour le moment</p>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">Nom</th>
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">Email</th>
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">Téléphone</th>
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">Statut</th>
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">Date</th>
                  <th className="text-right px-6 py-3 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {collaborators.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-800/50 transition">
                    <td className="px-6 py-4 text-white font-medium">{c.name}</td>
                    <td className="px-6 py-4 text-gray-400">{c.email}</td>
                    <td className="px-6 py-4 text-gray-400">{c.phone || '-'}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={async () => {
                          try {
                            await adminAPI.toggleUserStatus(c._id)
                            setCollaborators(collaborators.map(c2 => c2._id === c._id ? { ...c2, isActive: !c2.isActive } : c2))
                          } catch (err) {
                            alert(err.response?.data?.message || 'Erreur')
                          }
                        }}
                        className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                          c.isActive !== false
                            ? 'border-emerald-600 text-emerald-400 hover:border-red-600 hover:text-red-400'
                            : 'border-red-600 text-red-400 hover:border-emerald-600 hover:text-emerald-400'
                        } transition`}
                      >
                        {c.isActive !== false ? 'Actif' : 'Inactif'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => { if (confirm('Supprimer ce collaborateur ?')) { adminAPI.removeCollaborator(c._id).then(() => setCollaborators(collaborators.filter(c2 => c2._id !== c._id))).catch(() => alert('Erreur')) } }}
                        className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-full lg:h-screen w-64 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 lg:translate-x-0 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 shrink-0">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Proxima Digital" className="w-8 h-8 rounded-lg object-cover shadow-lg" />
            <span className="text-sm font-semibold text-white">Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <nav className="px-3 py-4 space-y-1 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSelectedProject(null); setSidebarOpen(false) }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeTab === item.id ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${activeTab === item.id ? 'text-white' : 'text-gray-500'}`} />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="px-3 py-4 border-t border-gray-800 shrink-0">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition">
            <LogOut className="w-4 h-4" /> {t('admin.logout')}
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-gray-900/80 backdrop-blur-xl border-b border-gray-800">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white"><Menu className="w-5 h-5" /></button>
            <div className="flex items-center gap-3 ml-auto">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Shield className="w-4 h-4 text-blue-400" />
                {user?.name || 'Admin'}
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
                {(user?.name || 'A').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>
        <main className="px-4 sm:px-6 lg:px-8 py-8">{renderContent()}</main>
      </div>
    </div>
  )
}
