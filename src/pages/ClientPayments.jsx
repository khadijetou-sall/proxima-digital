import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { paymentAPI, invoiceAPI } from '../api/axios'
import { ArrowLeft, CreditCard, CheckCircle, XCircle, RefreshCw } from 'lucide-react'

const statusLabels = {
  succeeded: 'Réussi',
  pending: 'En attente',
  failed: 'Échoué',
  refunded: 'Remboursé',
}

const statusColors = {
  succeeded: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  refunded: 'bg-gray-100 text-gray-600 border-gray-200',
}

export default function ClientPayments() {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    Promise.all([
      paymentAPI.getMyPayments(),
      invoiceAPI.getMyInvoices(),
    ]).then(([payRes, invRes]) => {
      setPayments(payRes.data.payments)
      setInvoices(invRes.data.invoices.filter((inv) => inv.status === 'unpaid'))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handlePay = async (invoiceId) => {
    setPaying(invoiceId)
    setMessage('')
    try {
      const res = await paymentAPI.createStripeSession({ invoiceId })
      if (res.data.url) {
        window.location.href = res.data.url
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Erreur lors du paiement')
    } finally {
      setPaying(null)
    }
  }

  const totalPaid = payments
    .filter((p) => p.status === 'succeeded')
    .reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Paiements</h1>
            <p className="text-sm text-gray-500 mt-1">Gérez vos paiements en ligne</p>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Retour
          </Link>
        </div>

        {message && (
          <div className="text-sm text-amber-600 bg-amber-50 px-4 py-3 rounded-xl border border-amber-200">
            {message}
          </div>
        )}

        {totalPaid > 0 && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <CreditCard className="w-5 h-5 text-emerald-600 mb-3" />
            <p className="text-2xl font-semibold text-gray-900">{totalPaid.toFixed(2)} €</p>
            <p className="text-xs text-gray-500 mt-0.5">Total payé</p>
          </div>
        )}

        {invoices.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-900">Factures en attente de paiement</h2>
            {invoices.map((inv) => (
              <div key={inv._id} className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">{inv.number || inv.title}</p>
                  <p className="text-xs text-gray-400">Échéance: {new Date(inv.dueDate).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-900">{inv.amount.toFixed(2)} €</span>
                  <button
                    onClick={() => handlePay(inv._id)}
                    disabled={paying === inv._id}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-medium hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {paying === inv._id ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CreditCard className="w-4 h-4" />
                    )}
                    Payer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : payments.length === 0 && invoices.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <CreditCard className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucun paiement</p>
            <p className="text-gray-400 text-xs mt-1">L'historique des paiements apparaîtra ici</p>
          </div>
        ) : (
          payments.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-900">Historique des paiements</h2>
              <div className="divide-y divide-gray-100">
                {payments.map((p) => (
                  <div key={p._id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {p.invoiceId?.number || 'Facture'} · {p.method === 'card' ? 'Carte bancaire' : p.method}
                      </p>
                      <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-gray-900">{p.amount.toFixed(2)} €</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[p.status]}`}>
                        {p.status === 'succeeded' ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {statusLabels[p.status]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  )
}
