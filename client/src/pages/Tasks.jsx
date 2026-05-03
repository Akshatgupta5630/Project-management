import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import TaskCard from '../components/TaskCard'
import Modal from '../components/Modal'

const EMPTY_TASK = { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', assigneeId: '', projectId: '' }

export default function Tasks() {
  const { isAdmin } = useAuth()
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', projectId: '' })
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [form, setForm] = useState(EMPTY_TASK)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchTasks = () => api.get('/tasks').then(r => setTasks(r.data))

  useEffect(() => {
    Promise.all([
      api.get('/tasks'),
      api.get('/projects'),
      api.get('/users')
    ]).then(([t, p, u]) => { setTasks(t.data); setProjects(p.data); setUsers(u.data) })
      .catch(console.error).finally(() => setLoading(false))
  }, [])

  const openCreate = () => { setEditTask(null); setForm(EMPTY_TASK); setError(''); setShowModal(true) }
  const openEdit = (task) => {
    setEditTask(task)
    setForm({ title: task.title, description: task.description, status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '', assigneeId: task.assignee?._id || '', projectId: task.project?._id || '' })
    setError(''); setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editTask) await api.put(`/tasks/${editTask._id}`, form)
      else await api.post('/tasks', form)
      setShowModal(false); fetchTasks()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save task') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return
    await api.delete(`/tasks/${id}`)
    fetchTasks()
  }

  const handleStatusChange = async (id, status) => {
    await api.put(`/tasks/${id}`, { status })
    fetchTasks()
  }

  const filtered = tasks.filter(t => {
    const s = filters.search.toLowerCase()
    return (
      (!s || t.title.toLowerCase().includes(s) || t.description?.toLowerCase().includes(s)) &&
      (!filters.status || t.status === filters.status) &&
      (!filters.priority || t.priority === filters.priority) &&
      (!filters.projectId || t.project?._id === filters.projectId)
    )
  })

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ New Task</button>
      </div>

      <div className="filters-bar">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search tasks…" value={filters.search} onChange={e => setFilter('search', e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: 130 }} value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
          <option value="OVERDUE">Overdue</option>
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 130 }} value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
          <option value="">All Priority</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 150 }} value={filters.projectId} onChange={e => setFilter('projectId', e.target.value)}>
          <option value="">All Projects</option>
          {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading-screen" style={{ height: 300 }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✓</div>
          <p className="empty-state-title">No tasks found</p>
          <p className="empty-state-text">Try adjusting filters or create a new task</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(t => (
            <TaskCard key={t._id} task={t} onEdit={openEdit} onDelete={handleDelete} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editTask ? 'Edit Task' : 'Create Task'} onClose={() => setShowModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : editTask ? 'Update' : 'Create'}</button>
          </>}>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="Task title" autoFocus value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Project *</label>
            <select className="form-select" value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })}>
              <option value="">-- Select Project --</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="Task description…" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input type="date" className="form-input" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Assignee</label>
              <select className="form-select" value={form.assigneeId} onChange={e => setForm({ ...form, assigneeId: e.target.value })}>
                <option value="">Unassigned</option>
                {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
