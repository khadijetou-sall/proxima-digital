import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { quoteAPI } from '../api/axios'
import { FileText, ArrowLeft, ChevronRight, CheckCircle, XCircle, Clock, Send, Eye, Download, Receipt, AlertTriangle } from 'lucide-react'

const statusIcons = {
  draft: Clock,
  sent: Send,
  accepted: CheckCircle,
  rejected: XCircle,
  expired: AlertTriangle,
}

const statusLabels = {
  draft: 'Brouillon',
  sent: 'Envoyé',
  accepted: 'Accepté',
  rejected: 'Refusé',
  expired: 'Expiré',
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-600 border-gray-200',
  sent: 'bg-blue-50 text-blue-700 border-blue-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  expired: 'bg-orange-50 text-orange-700 border-orange-200',
}

export default function ClientQuotes() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedQuote, setSelectedQuote] = useState(null)

  useEffect(() => {
    quoteAPI.getMyQuotes()
      .then((res) => setQuotes(res.data.quotes))
      .catch(() => setQuotes([]))
      .finally(() => setLoading(false))
  }, [])

  const totalAmount = quotes.reduce((sum, q) => sum + q.total, 0)
  const acceptedCount = quotes.filter((q) => q.status === 'accepted').length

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

  if (selectedQuote) {
    const q = selectedQuote
    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <button onClick={() => setSelectedQuote(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition">
            <ArrowLeft className="w-4 h-4" /> Retour aux devis
          </button>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Devis {q.number}</span>
                <h1 className="text-2xl font-semibold text-gray-900 mt-0.5">{q.title}</h1>
                <p className="text-sm text-gray-400 mt-1">
                  Projet: {q.projectId?.projectTitle || 'N/A'} · {new Date(q.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusColors[q.status]}`}>
                  {statusLabels[q.status]}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <span className="text-xs text-gray-400">Validité</span>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{q.validityDate ? new Date(q.validityDate).toLocaleDateString('fr-FR') : 'N/A'}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <span className="text-xs text-gray-400">Délai de livraison</span>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{q.deliveryDelay || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <span className="text-xs text-gray-400">Acompte</span>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">
                  {q.deposit?.value > 0
                    ? (q.deposit.type === 'percentage' ? `${q.deposit.value}%` : `${q.deposit.value.toFixed(2)} €`)
                    : 'N/A'}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <span className="text-xs text-gray-400">Mode de paiement</span>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{q.paymentMethod || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <span className="text-xs text-gray-400">Révisions</span>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{q.revisionTerms || 'N/A'}</p>
              </div>
              {q.paymentTerms && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <span className="text-xs text-gray-400">Conditions de paiement</span>
                  <p className="text-sm font-semibold text-gray-900 mt-0.5">{q.paymentTerms}</p>
                </div>
              )}
            </div>

            {q.notes && (
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600">{q.notes}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Détails</h3>
              <div className="bg-gray-50 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left px-4 py-3 text-gray-500 font-medium">Description</th>
                      <th className="text-center px-4 py-3 text-gray-500 font-medium">Qté</th>
                      <th className="text-right px-4 py-3 text-gray-500 font-medium">Prix unitaire</th>
                      <th className="text-right px-4 py-3 text-gray-500 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {q.items.map((item, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3 text-gray-900">{item.description}</td>
                        <td className="px-4 py-3 text-center text-gray-600">{item.quantity}</td>
                        <td className="px-4 py-3 text-right text-gray-600">{item.unitPrice.toFixed(2)} €</td>
                        <td className="px-4 py-3 text-right font-semibold text-gray-900">{(item.quantity * item.unitPrice).toFixed(2)} €</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-gray-200 bg-gray-100">
                      <td colSpan={3} className="px-4 py-3 text-right font-semibold text-gray-900">Total</td>
                      <td className="px-4 py-3 text-right font-bold text-gray-900">{q.total.toFixed(2)} €</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => handleDownloadPdf(q._id)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition">
                <Download className="w-4 h-4" /> Télécharger PDF
              </button>
              {q.status === 'sent' && (
                <div className="flex gap-2 ml-auto">
                  <button onClick={() => quoteAPI.respond(q._id, 'accepted').then(() => quoteAPI.getMyQuotes().then(r => setSelectedQuote(r.data.quotes.find(x => x._id === q._id))))} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition">
                    <CheckCircle className="w-4 h-4" /> Accepter
                  </button>
                  <button onClick={() => quoteAPI.respond(q._id, 'rejected').then(() => quoteAPI.getMyQuotes().then(r => setSelectedQuote(r.data.quotes.find(x => x._id === q._id))))} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition">
                    <XCircle className="w-4 h-4" /> Refuser
                  </button>
                </div>
              )}
            </div>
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
            <h1 className="text-2xl font-semibold text-gray-900">Mes devis</h1>
            <p className="text-sm text-gray-500 mt-1">{quotes.length} devis</p>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Tableau de bord
          </Link>
        </div>

        {quotes.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <FileText className="w-5 h-5 text-blue-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{totalAmount.toFixed(2)} €</p>
              <p className="text-xs text-gray-500 mt-0.5">Montant total</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <CheckCircle className="w-5 h-5 text-emerald-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{acceptedCount}</p>
              <p className="text-xs text-gray-500 mt-0.5">Devis acceptés</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : quotes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucun devis pour le moment</p>
            <p className="text-gray-400 text-xs mt-1">Les devis apparaîtront ici une fois créés par l'équipe</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {quotes.map((q) => (
              <div key={q._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between hover:border-gray-200 transition cursor-pointer" onClick={() => setSelectedQuote(q)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">{q.title}</h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[q.status]}`}>
                      {statusLabels[q.status]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {q.projectId?.projectTitle || 'Projet'} · {new Date(q.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-gray-900">{q.total.toFixed(2)} €</span>
                  <Eye className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
