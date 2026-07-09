import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { deliverableAPI, projectAPI } from '../api/axios'
import { ArrowLeft, Package, CheckCircle, AlertCircle, Download, FolderOpen, Eye, FileText } from 'lucide-react'

const statusConfig = {
  delivered: { label: 'Livré', class: 'bg-cyan-50 text-cyan-700 border-cyan-200', icon: Package },
  validated: { label: 'Validé', class: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle },
  revision_required: { label: 'Révision demandée', class: 'bg-amber-50 text-amber-700 border-amber-200', icon: AlertCircle },
}

export default function ClientDeliverables() {
  const [deliverables, setDeliverables] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [validating, setValidating] = useState(null)
  const [expandedProject, setExpandedProject] = useState(null)

  useEffect(() => {
    Promise.all([
      projectAPI.getMyProjects(),
      deliverableAPI.getMyDeliverables(),
    ]).then(([projRes, delivRes]) => {
      setProjects(projRes.data.projects)
      setDeliverables(delivRes.data.deliverables || delivRes.data)
    }).catch((err) => {
      setError(err?.response?.data?.message || 'Erreur lors du chargement des livrables')
    }).finally(() => setLoading(false))
  }, [])

  const handleValidate = async (deliverableId) => {
    if (!window.confirm('Confirmer la validation de ce livrable ?')) return
    setValidating(deliverableId)
    try {
      const res = await deliverableAPI.validate(deliverableId)
      setDeliverables((prev) =>
        prev.map((d) =>
          d._id === deliverableId ? { ...d, status: 'validated', ...(res.data?.deliverable || {}) } : d
        )
      )
    } catch {
      alert('Erreur lors de la validation')
    } finally {
      setValidating(null)
    }
  }

  const deliverablesByProject = projects.map((p) => ({
    ...p,
    projectDeliverables: deliverables.filter(
      (d) => d.projectId?._id === p._id || d.projectId === p._id
    ),
  })).filter((p) => p.projectDeliverables.length > 0)

  const totalDeliverables = deliverables.length
  const validatedCount = deliverables.filter((d) => d.status === 'validated').length

  if (expandedProject) {
    const p = expandedProject
    const projectDeliverables = deliverables.filter(
      (d) => d.projectId?._id === p._id || d.projectId === p._id
    )
    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <button onClick={() => setExpandedProject(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition">
            <ArrowLeft className="w-4 h-4" /> Retour
          </button>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">{p.projectTitle}</h2>
            <p className="text-sm text-gray-400 mb-4">{projectDeliverables.length} livrable{projectDeliverables.length !== 1 ? 's' : ''}</p>
            {projectDeliverables.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">Aucun livrable pour ce projet</p>
            ) : (
              <div className="space-y-3">
                {projectDeliverables.map((d) => {
                  const config = statusConfig[d.status] || { label: d.status, class: 'bg-gray-50 text-gray-600 border-gray-200', icon: FileText }
                  const Icon = config.icon
                  return (
                    <div key={d._id} className="bg-gray-50 rounded-xl p-4 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <Icon className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{d.name}</p>
                            {d.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{d.description}</p>}
                          </div>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border shrink-0 ${config.class}`}>
                          {config.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 ml-8">
                        {d.fileUrl && (
                          <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition">
                            <Download className="w-3 h-3" /> Télécharger
                          </a>
                        )}
                        {d.status === 'delivered' && d.fileUrl && (
                          <button
                            onClick={() => handleValidate(d._id)}
                            disabled={validating === d._id}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 transition disabled:opacity-50"
                          >
                            <CheckCircle className="w-3 h-3" />
                            {validating === d._id ? 'Validation...' : 'Valider'}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Livrables</h1>
            <p className="text-sm text-gray-500 mt-1">Consultez et validez les livrables de vos projets</p>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Tableau de bord
          </Link>
        </div>
        {totalDeliverables > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <CheckCircle className="w-5 h-5 text-emerald-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{validatedCount}/{totalDeliverables}</p>
              <p className="text-xs text-gray-500 mt-0.5">Livrables validés</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <Package className="w-5 h-5 text-cyan-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{totalDeliverables - validatedCount}</p>
              <p className="text-xs text-gray-500 mt-0.5">En attente / En cours</p>
            </div>
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <AlertCircle className="w-12 h-12 text-red-300 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">{error}</p>
          </div>
        ) : deliverablesByProject.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucun livrable pour le moment</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {deliverablesByProject.map((p) => {
              const projectValidated = p.projectDeliverables.filter((d) => d.status === 'validated').length
              return (
                <div key={p._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:border-gray-200 transition cursor-pointer" onClick={() => setExpandedProject(p)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FolderOpen className="w-5 h-5 text-gray-400" />
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">{p.projectTitle}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{p.projectDeliverables.length} livrable{p.projectDeliverables.length !== 1 ? 's' : ''} · {projectValidated} validé{projectValidated !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${p.projectDeliverables.length ? (projectValidated / p.projectDeliverables.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
