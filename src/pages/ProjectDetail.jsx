import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { projectAPI } from '../api/axios'
import { PROJECT_TYPE_LABELS, STATUS_CONFIG } from '../data/projectTypes'
import {
  ArrowLeft, Clock, AlertCircle, Eye, CheckCircle, MessageSquare, Send, Calendar, DollarSign, Bug, Package, Search, FileText,
} from 'lucide-react'

const statusIcons = {
  pending: Clock,
  analysis: Search,
  quotation: FileText,
  in_progress: AlertCircle,
  testing: Bug,
  delivered: Package,
  completed: CheckCircle,
}

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    projectAPI.getById(id)
      .then((res) => setProject(res.data.project))
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false))
  }, [id])

  const handleSendComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    setSending(true)
    try {
      const res = await projectAPI.addComment(id, { text: commentText })
      setProject(res.data.project)
      setCommentText('')
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur')
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!project) return null

  const StatusIcon = statusIcons[project.status] || Clock
  const statusCfg = STATUS_CONFIG[project.status]

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Tableau de bord</span>
          </Link>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-gray-900">{project.projectTitle}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                  {PROJECT_TYPE_LABELS[project.projectType] || project.projectType}
                </span>
              </div>
              <h1 className="text-2xl font-semibold text-gray-900">{project.projectTitle}</h1>
              <p className="text-sm text-gray-400 mt-1">
                Créé le {new Date(project.createdAt).toLocaleDateString('fr-FR')}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusCfg?.class || 'bg-gray-50 text-gray-600'}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              {statusCfg?.label || project.status}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            {project.urgency && (
              <div className="flex items-center gap-1.5 text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
                <Calendar className="w-4 h-4 text-gray-400" />
                Urgence: <span className="capitalize font-medium">{project.urgency}</span>
              </div>
            )}
          </div>

          {project.description && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-sm text-gray-700">{project.description}</p>
            </div>
          )}
        </div>

        {project.formData && Object.keys(project.formData).length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Détails du cahier des charges</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(project.formData).map(([key, value]) => {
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

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-gray-400" />
            Commentaires ({project.comments?.length || 0})
          </h2>

          <div className="space-y-4 mb-6 max-h-80 overflow-y-auto">
            {(!project.comments || project.comments.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-6">Aucun commentaire pour le moment</p>
            )}
            {project.comments?.map((c) => (
              <div key={c._id} className={`flex gap-3 ${c.isAdmin ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  c.isAdmin
                    ? 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white'
                    : 'bg-gray-200 text-gray-600'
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
                  <p className="text-[10px] text-gray-400 mt-1">
                    {new Date(c.createdAt).toLocaleDateString('fr-FR')} à {new Date(c.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendComment} className="flex gap-3">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Écrivez un commentaire..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
            <button
              type="submit"
              disabled={sending || !commentText.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Envoyer
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
