import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { documentAPI } from '../api/axios'
import { FileText, ArrowLeft, FolderOpen, Book, Shield, Download, Calendar, ExternalLink, File, Receipt } from 'lucide-react'

const typeIcons = {
  contract: FileText,
  invoice: Receipt,
  report: FileText,
  guide: Book,
  legal: Shield,
  other: File,
}

const typeLabels = {
  contract: 'Contrats',
  invoice: 'Factures',
  report: 'Rapports',
  guide: 'Guides',
  legal: 'Documents légaux',
  other: 'Autres',
}

const typeOrder = ['contract', 'invoice', 'report', 'guide', 'legal', 'other']

export default function ClientDocuments() {
  const { user } = useAuth()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    documentAPI.getMyDocuments()
      .then((res) => setDocuments(res.data.documents || res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  const grouped = documents.reduce((acc, doc) => {
    const type = doc.type || 'other'
    if (!acc[type]) acc[type] = []
    acc[type].push(doc)
    return acc
  }, {})

  Object.keys(grouped).forEach((type) => {
    grouped[type].sort((a, b) => new Date(b.uploadedAt || b.createdAt) - new Date(a.uploadedAt || a.createdAt))
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Mes documents</h1>
            </div>
          </div>
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Mes documents</h1>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Erreur lors du chargement des documents</p>
            <p className="text-gray-400 text-xs mt-1">Veuillez réessayer plus tard</p>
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
            <h1 className="text-2xl font-semibold text-gray-900">Mes documents</h1>
            <p className="text-sm text-gray-500 mt-1">{documents.length} document{documents.length > 1 ? 's' : ''}</p>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Tableau de bord
          </Link>
        </div>

        {documents.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <FolderOpen className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucun document pour le moment</p>
            <p className="text-gray-400 text-xs mt-1">Les documents apparaîtront ici une fois ajoutés par l'équipe</p>
          </div>
        ) : (
          typeOrder.map((type) => {
            const docs = grouped[type]
            if (!docs || docs.length === 0) return null
            const Icon = typeIcons[type] || File
            return (
              <section key={type}>
                <div className="flex items-center gap-2 mb-4">
                  <Icon className="w-5 h-5 text-gray-500" />
                  <h2 className="text-lg font-semibold text-gray-900">{typeLabels[type] || type}</h2>
                  <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{docs.length}</span>
                </div>
                <div className="grid gap-3">
                  {docs.map((doc) => {
                    const DocIcon = typeIcons[type] || File
                    return (
                      <a
                        key={doc._id}
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-start justify-between hover:border-gray-200 transition group"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                            <DocIcon className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition">{doc.name}</h3>
                            {doc.description && (
                              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{doc.description}</p>
                            )}
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                              {doc.projectId?.projectTitle && (
                                <span>{doc.projectId.projectTitle}</span>
                              )}
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {new Date(doc.uploadedAt || doc.createdAt).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-4">
                          <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition" />
                        </div>
                      </a>
                    )
                  })}
                </div>
              </section>
            )
          })
        )}
      </div>
    </div>
  )
}
