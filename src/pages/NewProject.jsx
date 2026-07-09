import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { projectAPI } from '../api/axios'
import { PROJECT_TYPES } from '../data/projectTypes'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft, ArrowRight, Send, Check, FileText,
  Globe, ShoppingCart, Monitor, Smartphone, GraduationCap,
  BookOpen, HeartPulse, Calendar, Store, Users, Sparkles,
  Building2, Plane, Building, Truck, UtensilsCrossed, Bed,
} from 'lucide-react'

const iconMap = {
  Globe, ShoppingCart, Monitor, Smartphone, GraduationCap,
  BookOpen, HeartPulse, Calendar, Store, Users, Sparkles,
  Building2, Plane, Building, Truck, UtensilsCrossed, Bed,
}

const steps = ['project-type', 'details', 'form', 'review']

export default function NewProject() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const [step, setStep] = useState(0)
  const [selectedType, setSelectedType] = useState(null)
  const [form, setForm] = useState({
    projectTitle: '',
    description: '',
    urgency: 'normal',
    formData: {},
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const typeConfig = selectedType
    ? PROJECT_TYPES.find((pt) => pt.id === selectedType)
    : null

  const updateFormData = (name, value) => {
    setForm((prev) => ({
      ...prev,
      formData: { ...prev.formData, [name]: value },
    }))
  }

  const canProceed = () => {
    if (step === 0) return selectedType !== null
    if (step === 1) return form.projectTitle.trim().length > 0
    if (step === 2) {
      if (!typeConfig) return true
      return typeConfig.fields
        .filter((f) => f.required)
        .every((f) => {
          const val = form.formData[f.name]
          if (f.type === 'multiselect') return val && val.length > 0
          return val && val.toString().trim().length > 0
        })
    }
    return true
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const data = {
        projectTitle: form.projectTitle,
        projectType: selectedType,
        description: form.description,
        urgency: form.urgency,
        formData: form.formData,
      }
      const res = await projectAPI.create(data)
      navigate(`/dashboard/projects/${res.data.project._id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du projet.')
    } finally {
      setSubmitting(false)
    }
  }

  const renderTypeSelection = () => (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Choisissez votre type de projet</h2>
      <p className="text-sm text-gray-500 mb-8">Sélectionnez la catégorie qui correspond le mieux à votre besoin</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PROJECT_TYPES.map((pt) => {
          const Icon = iconMap[pt.icon] || Sparkles
          const isSelected = selectedType === pt.id
          return (
            <button
              key={pt.id}
              onClick={() => setSelectedType(pt.id)}
              className={`text-left p-5 rounded-xl border-2 transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${pt.color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">{pt.label}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{pt.description}</p>
            </button>
          )
        })}
      </div>
    </div>
  )

  const renderDetails = () => (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Informations générales</h2>
      <p className="text-sm text-gray-500 mb-6">Donnez un titre à votre projet et quelques informations de base</p>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Titre du projet *</label>
        <input
          type="text"
          required
          value={form.projectTitle}
          onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          placeholder="Ex: Site vitrine pour mon cabinet"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
          placeholder="Décrivez brièvement votre projet"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Urgence</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'urgent', label: 'Urgent', desc: 'Sous 1-2 semaines', class: 'border-red-200 bg-red-50 text-red-700' },
            { value: 'normal', label: 'Normal', desc: 'Sous 1-2 mois', class: 'border-blue-200 bg-blue-50 text-blue-700' },
            { value: 'flexible', label: 'Flexible', desc: 'Pas de date précise', class: 'border-gray-200 bg-gray-50 text-gray-600' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm({ ...form, urgency: opt.value })}
              className={`p-4 rounded-xl border-2 text-left transition ${
                form.urgency === opt.value ? `${opt.class} border-current` : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              }`}
            >
              <p className="text-sm font-semibold">{opt.label}</p>
              <p className="text-xs mt-0.5 opacity-75">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  const renderField = (field) => {
    const value = form.formData[field.name] || (field.type === 'multiselect' ? [] : '')

    switch (field.type) {
      case 'text':
      case 'number':
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {field.label} {field.required && '*'}
            </label>
            <input
              type={field.type}
              value={value}
              onChange={(e) => updateFormData(field.name, e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              placeholder={field.placeholder || ''}
            />
          </div>
        )

      case 'textarea':
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {field.label} {field.required && '*'}
            </label>
            <textarea
              value={value}
              onChange={(e) => updateFormData(field.name, e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
              placeholder={field.placeholder || ''}
            />
          </div>
        )

      case 'select':
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {field.label} {field.required && '*'}
            </label>
            <select
              value={value}
              onChange={(e) => updateFormData(field.name, e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            >
              <option value="">Sélectionnez...</option>
              {field.options.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        )

      case 'multiselect':
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {field.label} {field.required && '*'}
            </label>
            <div className="flex flex-wrap gap-2">
              {field.options.map((opt) => {
                const selected = value.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? value.filter((v) => v !== opt)
                        : [...value, opt]
                      updateFormData(field.name, next)
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      selected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const renderFormFields = () => {
    if (!typeConfig) return null
    return (
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Cahier des charges - {typeConfig.label}</h2>
        <p className="text-sm text-gray-500 mb-6">Répondez aux questions ci-dessous pour décrire votre projet</p>
        <div className="space-y-5">
          {typeConfig.fields.map(renderField)}
        </div>
      </div>
    )
  }

  const renderReview = () => (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Récapitulatif</h2>
      <p className="text-sm text-gray-500 mb-6">Vérifiez les informations avant d'envoyer votre demande</p>

      <div className="bg-gray-50 rounded-xl p-6 space-y-4 border border-gray-200">
        <div>
          <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">Type de projet</span>
          <p className="text-sm font-semibold text-gray-900 mt-0.5">{typeConfig?.label}</p>
        </div>
        <div>
          <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">Titre</span>
          <p className="text-sm font-semibold text-gray-900 mt-0.5">{form.projectTitle}</p>
        </div>
        {form.description && (
          <div>
            <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">Description</span>
            <p className="text-sm text-gray-700 mt-0.5">{form.description}</p>
          </div>
        )}
        <div>
          <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">Urgence</span>
          <p className="text-sm font-semibold text-gray-900 mt-0.5 capitalize">{form.urgency}</p>
        </div>
        {typeConfig && Object.keys(form.formData).length > 0 && (
          <div className="border-t border-gray-200 pt-4">
            <span className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-3 block">Détails du projet</span>
            <div className="space-y-2">
              {typeConfig.fields.map((f) => {
                const val = form.formData[f.name]
                if (!val || (Array.isArray(val) && val.length === 0)) return null
                return (
                  <div key={f.name} className="flex justify-between text-sm">
                    <span className="text-gray-500">{f.label}</span>
                    <span className="text-gray-900 font-medium text-right max-w-[60%]">
                      {Array.isArray(val) ? val.join(', ') : val}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )

  const stepLabels = ['Type de projet', 'Informations', 'Formulaire', 'Récapitulatif']

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
          <button
            onClick={() => step === 0 ? navigate('/dashboard') : setStep(step - 1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">{step === 0 ? 'Retour' : 'Précédent'}</span>
          </button>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-gray-900">Nouveau projet</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex items-center">
              <div className={`flex items-center gap-2 ${i <= step ? 'text-blue-600' : 'text-gray-300'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  i < step
                    ? 'bg-blue-600 text-white'
                    : i === step
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}>
                  {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:inline ${i <= step ? 'text-gray-900' : 'text-gray-300'}`}>
                  {label}
                </span>
              </div>
              {i < stepLabels.length - 1 && (
                <div className={`w-8 sm:w-16 h-px mx-2 ${i < step ? 'bg-blue-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {error && (
            <div className="mb-6 text-sm text-red-500 bg-red-50 px-4 py-3 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          {step === 0 && renderTypeSelection()}
          {step === 1 && renderDetails()}
          {step === 2 && renderFormFields()}
          {step === 3 && renderReview()}

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <button
              onClick={() => step === 0 ? navigate('/dashboard') : setStep(step - 1)}
              className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition"
            >
              {step === 0 ? 'Annuler' : 'Précédent'}
            </button>

            {step < steps.length - 1 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Suivant
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-8 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? 'Envoi...' : 'Envoyer ma demande'}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
