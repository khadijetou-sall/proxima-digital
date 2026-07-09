import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { invoiceAPI } from '../api/axios'
import { ArrowLeft, Receipt, CreditCard, CheckCircle, AlertTriangle, Clock } from 'lucide-react'

const statusIcons = {
  unpaid: Clock,
  paid: CheckCircle,
  overdue: AlertTriangle,
  cancelled: AlertTriangle,
}

const statusLabels = {
  unpaid: 'Impayée',
  paid: 'Payée',
  overdue: 'En retard',
  cancelled: 'Annulée',
}

const statusColors = {
  unpaid: 'bg-amber-50 text-amber-700 border-amber-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  overdue: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-gray-100 text-gray-600 border-gray-200',
}

export default function ClientInvoices() {
  const { user } = useAuth()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    invoiceAPI.getMyInvoices()
      .then((res) => setInvoices(res.data.invoices))
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false))
  }, [])

  const unpaidTotal = invoices.filter((inv) => inv.status === 'unpaid' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.amount, 0)

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Mes factures</h1>
            <p className="text-sm text-gray-500 mt-1">{invoices.length} facture{invoices.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Tableau de bord
          </Link>
        </div>

        {invoices.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <Receipt className="w-5 h-5 text-blue-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{invoices.length}</p>
              <p className="text-xs text-gray-500 mt-0.5">Total factures</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <CreditCard className="w-5 h-5 text-amber-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{unpaidTotal.toFixed(2)} €</p>
              <p className="text-xs text-gray-500 mt-0.5">Impayé</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : invoices.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <Receipt className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucune facture</p>
            <p className="text-gray-400 text-xs mt-1">Les factures apparaîtront ici une fois créées</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {invoices.map((inv) => {
              const Icon = statusIcons[inv.status] || Clock
              return (
                <div key={inv._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between hover:border-gray-200 transition">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900">{inv.number || inv.title}</h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[inv.status]}`}>
                        <Icon className="w-3 h-3" />{statusLabels[inv.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {inv.projectId?.projectTitle || 'Projet'} · Échéance: {new Date(inv.dueDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-sm font-semibold text-gray-900">{inv.amount.toFixed(2)} €</p>
                    {inv.status === 'unpaid' && (
                      <Link to="/dashboard/payments" className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                        Payer →
                      </Link>
                    )}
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
