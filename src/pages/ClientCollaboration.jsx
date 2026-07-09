import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { projectAPI, taskAPI, deliverableAPI, contactAPI } from '../api/axios'
import {
  ArrowLeft, Users, Mail, Building2, MessageSquare, CheckCircle,
  Clock, AlertCircle, TrendingUp, FolderOpen, FileText, Send,
  Phone, Calendar, User,
} from 'lucide-react'

const STATUS_CONFIG = {
  pending: { label: 'En attente', class: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
  analysis: { label: 'Analyse', class: 'bg-blue-50 text-blue-700 border-blue-200', icon: AlertCircle },
  quotation: { label: 'Devis', class: 'bg-purple-50 text-purple-700 border-purple-200', icon: FileText },
  in_progress: { label: 'En cours', class: 'bg-cyan-50 text-cyan-700 border-cyan-200', icon: TrendingUp },
  testing: { label: 'Test', class: 'bg-orange-50 text-orange-700 border-orange-200', icon: AlertCircle },
  delivered: { label: 'Livré', class: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: FolderOpen },
  completed: { label: 'Terminé', class: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle },
}

export default function ClientCollaboration() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [deliverables, setDeliverables] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    Promise.all([
      projectAPI.getMyProjects(),
      taskAPI.getAll(),
      deliverableAPI.getMyDeliverables(),
    ]).then(([projRes, taskRes, delRes]) => {
      setProjects(projRes.data.projects || [])
      setTasks(taskRes.data.tasks || [])
      setDeliverables(delRes.data.deliverables || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const activeProjects = projects.filter(p => p.status !== 'completed')
  const completedProjects = projects.filter(p => p.status === 'completed')
  const totalTasks = tasks.length
  const doneTasks = tasks.filter(t => t.status === 'done').length
  const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0
  const totalDeliverables = deliverables.length

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!message.trim()) return
    setSending(true)
    try {
      await contactAPI.create({ subject: 'other', message })
      setSent(true)
      setMessage('')
      setTimeout(() => setSent(false), 4000)
    } catch {
      alert('Erreur lors de l\'envoi.')
    } finally {
      setSending(false)
    }
  }

  const teamMembers = [
    { name: 'Proxima Digital', role: 'Agence digitale', email: 'digitalproxima317@gmail.com', initial: 'P', color: 'from-blue-600 to-cyan-500' },
  ]

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl hover:bg-gray-100 transition">
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
            <div>
              <h1 className="text-sm font-semibold text-gray-900">Collaboration</h1>
              <p className="text-[11px] text-gray-500">Espace collaboratif</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <User className="w-3.5 h-3.5" />
            {user?.name}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2 space-y-6">

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-blue-600" />
                  Projets en cours ({activeProjects.length})
                </h2>
                <Link to="/dashboard" className="text-xs font-medium text-blue-600 hover:text-blue-700 transition">
                  Voir tout
                </Link>
              </div>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : activeProjects.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Aucun projet en cours</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeProjects.map((project) => {
                    const cfg = STATUS_CONFIG[project.status] || STATUS_CONFIG.pending
                    const StatusIcon = cfg.icon
                    const projectTasks = tasks.filter(t => t.projectId?._id === project._id || t.projectId === project._id)
                    const doneProjectTasks = projectTasks.filter(t => t.status === 'done').length
                    const projectProgress = projectTasks.length > 0 ? Math.round((doneProjectTasks / projectTasks.length) * 100) : 0
                    return (
                      <Link
                        key={project._id}
                        to={`/dashboard/projects/${project._id}`}
                        className="block p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all group"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition">{project.projectTitle}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">{project.projectType}</p>
                          </div>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${cfg.class}`}>
                            <StatusIcon className="w-3 h-3" />
                            {cfg.label}
                          </span>
                        </div>
                        {projectTasks.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] text-gray-400">
                              <span>{doneProjectTasks}/{projectTasks.length} tâches</span>
                              <span>{projectProgress}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500"
                                style={{ width: `${projectProgress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

            {completedProjects.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  Projets terminés ({completedProjects.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {completedProjects.map((project) => (
                    <Link
                      key={project._id}
                      to={`/dashboard/projects/${project._id}`}
                      className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-emerald-200 transition"
                    >
                      <p className="text-sm font-medium text-gray-900">{project.projectTitle}</p>
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                Envoyer un message à l'équipe
              </h2>
              {sent ? (
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <p className="text-sm font-medium">Message envoyé ! Nous vous répondrons rapidement.</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="space-y-3">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Un question sur vos projets ? Besoin d'une information ?"
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sending || !message.trim()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sending ? 'Envoi...' : <><Send className="w-4 h-4" /> Envoyer</>}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="space-y-6">

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Vue d'ensemble
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                    <span>Progression globale</span>
                    <span className="font-medium text-gray-900">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-700"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-blue-700">{activeProjects.length}</p>
                    <p className="text-[10px] text-blue-600/70">En cours</p>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-emerald-700">{completedProjects.length}</p>
                    <p className="text-[10px] text-emerald-600/70">Terminés</p>
                  </div>
                  <div className="bg-cyan-50 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-cyan-700">{totalTasks}</p>
                    <p className="text-[10px] text-cyan-600/70">Tâches</p>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-purple-700">{totalDeliverables}</p>
                    <p className="text-[10px] text-purple-600/70">Livrables</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
                <Users className="w-4 h-4 text-blue-600" />
                Notre équipe
              </h2>
              <div className="space-y-3">
                {teamMembers.map((member, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${member.color} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                      {member.initial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{member.name}</p>
                      <p className="text-[11px] text-gray-400">{member.role}</p>
                    </div>
                    <a href={`mailto:${member.email}`} className="p-2 rounded-lg hover:bg-white transition text-gray-400 hover:text-blue-600">
                      <Mail className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <a
                  href="mailto:digitalproxima317@gmail.com"
                  className="flex items-center gap-2 text-xs text-gray-500 hover:text-blue-600 transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  digitalproxima317@gmail.com
                </a>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 rounded-2xl p-6 text-white">
              <h2 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4" />
                Assistance prioritaire
              </h2>
              <p className="text-xs text-blue-200 mb-4">
                Notre équipe est disponible pour répondre à toutes vos questions concernant vos projets.
              </p>
              <a
                href="mailto:digitalproxima317@gmail.com"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 text-white text-xs font-medium hover:bg-white/25 transition backdrop-blur-sm"
              >
                <Mail className="w-3.5 h-3.5" /> Contacter l'équipe
              </a>
            </div>

          </div>
        </div>
      </main>
    </div>
  )
}
