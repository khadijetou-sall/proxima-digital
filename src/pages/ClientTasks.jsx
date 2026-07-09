import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { taskAPI, projectAPI } from '../api/axios'
import { ArrowLeft, CheckCircle, Circle, AlertCircle, Clock, Flag, User, Calendar, FolderOpen } from 'lucide-react'

const priorityColors = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-blue-50 text-blue-700',
  high: 'bg-amber-50 text-amber-700',
  urgent: 'bg-red-50 text-red-700',
}

export default function ClientTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedProject, setExpandedProject] = useState(null)

  useEffect(() => {
    Promise.all([
      projectAPI.getMyProjects(),
      taskAPI.getAll(),
    ]).then(([projRes, taskRes]) => {
      setProjects(projRes.data.projects)
      setTasks(taskRes.data.tasks)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const tasksByProject = projects.map((p) => ({
    ...p,
    projectTasks: tasks.filter((t) => t.projectId?._id === p._id || t.projectId === p._id),
  })).filter((p) => p.projectTasks.length > 0)

  const totalTasks = tasks.length
  const doneTasks = tasks.filter((t) => t.status === 'done').length

  if (expandedProject) {
    const p = expandedProject
    const projectTasks = tasks.filter((t) => t.projectId?._id === p._id || t.projectId === p._id)
    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <button onClick={() => setExpandedProject(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 transition">
            <ArrowLeft className="w-4 h-4" /> Retour
          </button>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">{p.projectTitle}</h2>
            <p className="text-sm text-gray-400 mb-4">{projectTasks.length} tâche{projectTasks.length !== 1 ? 's' : ''}</p>
            {projectTasks.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">Aucune tâche pour ce projet</p>
            ) : (
              <div className="space-y-3">
                {projectTasks.map((task) => (
                  <div key={task._id} className="bg-gray-50 rounded-xl p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        {task.status === 'done' ? (
                          <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                        ) : task.status === 'in_progress' ? (
                          <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-300 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <p className={`text-sm font-medium ${task.status === 'done' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                            {task.title}
                          </p>
                          {task.description && <p className="text-xs text-gray-500 mt-0.5">{task.description}</p>}
                        </div>
                      </div>
                      {task.priority && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityColors[task.priority]}`}>{task.priority}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-gray-400 ml-8">
                      {task.assignedTo && <span className="flex items-center gap-1"><User className="w-3 h-3" />{task.assignedTo}</span>}
                      {task.dueDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>}
                    </div>
                  </div>
                ))}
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
            <h1 className="text-2xl font-semibold text-gray-900">Tâches</h1>
            <p className="text-sm text-gray-500 mt-1">Suivi des tâches de vos projets</p>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Tableau de bord
          </Link>
        </div>
        {totalTasks > 0 && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <CheckCircle className="w-5 h-5 text-emerald-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{doneTasks}/{totalTasks}</p>
              <p className="text-xs text-gray-500 mt-0.5">Tâches terminées</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <Clock className="w-5 h-5 text-amber-600 mb-3" />
              <p className="text-2xl font-semibold text-gray-900">{totalTasks - doneTasks}</p>
              <p className="text-xs text-gray-500 mt-0.5">En cours / À faire</p>
            </div>
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tasksByProject.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <CheckCircle className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">Aucune tâche pour le moment</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {tasksByProject.map((p) => {
              const projectDone = p.projectTasks.filter((t) => t.status === 'done').length
              return (
                <div key={p._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:border-gray-200 transition cursor-pointer" onClick={() => setExpandedProject(p)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FolderOpen className="w-5 h-5 text-gray-400" />
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">{p.projectTitle}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{p.projectTasks.length} tâches · {projectDone} terminées</p>
                      </div>
                    </div>
                    <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${p.projectTasks.length ? (projectDone / p.projectTasks.length) * 100 : 0}%` }} />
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
