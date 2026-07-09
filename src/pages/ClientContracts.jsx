import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { contractAPI } from '../api/axios'
import { FileText, ArrowLeft, Eye, CheckCircle, XCircle, Clock, Send, Pen, User, Calendar, Globe } from 'lucide-react'

const statusIcons = {
  draft: Clock,
  sent: Send,
  signed: CheckCircle,
  completed: CheckCircle,
}

const statusLabels = {
  draft: 'Brouillon',
  sent: 'Envoyé',
  signed: 'Signé',
  completed: 'Terminé',
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-600 border-gray-200',
  sent: 'bg-blue-50 text-blue-700 border-blue-200',
  signed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
}

export default function ClientContracts() {
  const { user } = useAuth()
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedContract, setSelectedContract] = useState(null)
  const [showSignModal, setShowSignModal] = useState(false)
  const [signing, setSigning] = useState(false)
  const [signError, setSignError] = useState('')
  const [fullName, setFullName] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)

  useEffect(() => {
    contractAPI.getMyContracts()
      .then((res) => setContracts(res.data.contracts))
      .catch(() => setContracts([]))
      .finally(() => setLoading(false))
  }, [])

  const pendingSignatures = contracts.filter((c) => c.status === 'sent').length

  const handleSign = async () => {
    if (!fullName.trim() || !acceptTerms) return
    setSigning(true)
    setSignError('')
    try {
      const res = await contractAPI.sign(selectedContract._id, { fullName: fullName.trim() })
      setSelectedContract(res.data.contract)
      setShowSignModal(false)
      setFullName('')
      setAcceptTerms(false)
      setContracts((prev) => prev.map((c) => c._id === res.data.contract._id ? res.data.contract : c))
    } catch (err) {
      setSignError(err.response?.data?.message || 'Erreur lors de la signature')
    } finally {
      setSigning(false)
    }
  }

  if (selectedContract) {
    const c = selectedContract
    const StatusIcon = statusIcons[c.status]
    const signature = c.signatures?.[0]

    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <button onClick={() => setSelectedContract(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition">
            <ArrowLeft className="w-4 h-4" /> Retour aux contrats
          </button>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Contrat</span>
                <h1 className="text-2xl font-semibold text-gray-900 mt-0.5">{c.title}</h1>
                <p className="text-sm text-gray-400 mt-1">
                  {c.contractType && <>{c.contractType} · </>}
                  {c.projectId?.projectTitle || ''} · {new Date(c.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusColors[c.status]}`}>
                <StatusIcon className="w-3.5 h-3.5" />{statusLabels[c.status]}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                <p className="text-xs text-gray-400 font-medium">Client</p>
                <p className="text-sm font-semibold text-gray-900">{c.clientId?.name || 'N/A'}</p>
                <p className="text-xs text-gray-500">{c.clientId?.email || ''}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                <p className="text-xs text-gray-400 font-medium">Type de contrat</p>
                <p className="text-sm font-semibold text-gray-900">{c.contractType || 'N/A'}</p>
              </div>
            </div>

            {c.description && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Description</h3>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{c.description}</p>
                </div>
              </div>
            )}

            {c.terms && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Conditions générales</h3>
                <div className="bg-gray-50 rounded-xl p-4 max-h-40 overflow-y-auto">
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{c.terms}</p>
                </div>
              </div>
            )}

            {signature ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-semibold text-emerald-800">Signé par {signature.fullName}</h3>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-emerald-700">
                  <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{signature.fullName}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(signature.signedAt).toLocaleDateString('fr-FR')}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{new Date(signature.signedAt).toLocaleTimeString('fr-FR')}</span>
                  {signature.ipAddress && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />{signature.ipAddress}</span>}
                </div>
              </div>
            ) : c.status === 'sent' && (
              <button onClick={() => setShowSignModal(true)} className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition">
                <Pen className="w-4 h-4" /> Signer le contrat
              </button>
            )}
          </div>
        </div>

        {showSignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => { if (!signing) setShowSignModal(false) }}>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 w-full max-w-md space-y-5" onClick={(e) => e.stopPropagation()}>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Signature électronique</h2>
                <p className="text-sm text-gray-500 mt-1">Signez le contrat &laquo;{selectedContract.title}&raquo;</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Votre nom complet"
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={signing}
                  />
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    disabled={signing}
                  />
                  <span className="text-sm text-gray-600">J'accepte les conditions générales du contrat et confirme ma signature électronique</span>
                </label>

                {signError && (
                  <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3 flex items-center gap-2">
                    <XCircle className="w-4 h-4 shrink-0" />{signError}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowSignModal(false)}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
                  disabled={signing}
                >
                  Annuler
                </button>
                <button
                  onClick={handleSign}
                  disabled={!fullName.trim() || !acceptTerms || signing}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {signing ? (
                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signature...</>
                  ) : (
                    <><Pen className="w-4 h-4" /> Signer</>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Mes contrats</h1>
            <p className="text-sm text-gray-500 mt-1">{contracts.length} contrat{contracts.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Tableau de bord
          </Link>
        </div>

        {contracts.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <FileText className="w-5 h-5 text-blue-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{contracts.length}</p>
              <p className="text-xs text-gray-500 mt-0.5">Total des contrats</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <Pen className="w-5 h-5 text-amber-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{pendingSignatures}</p>
              <p className="text-xs text-gray-500 mt-0.5">En attente de signature</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : contracts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucun contrat pour le moment</p>
            <p className="text-gray-400 text-xs mt-1">Les contrats apparaîtront ici une fois créés par l'équipe</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {contracts.map((c) => {
              const StatusIcon = statusIcons[c.status]
              return (
                <div key={c._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between hover:border-gray-200 transition cursor-pointer" onClick={() => setSelectedContract(c)}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900">{c.title}</h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[c.status]}`}>
                        <StatusIcon className="w-3 h-3" />{statusLabels[c.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {c.projectId?.projectTitle || 'Projet'} · {new Date(c.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-gray-400">{c.contractType || ''}</span>
                    <Eye className="w-4 h-4 text-gray-400" />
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
