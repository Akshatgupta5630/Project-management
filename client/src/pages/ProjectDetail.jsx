import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import TaskCard from '../components/TaskCard'
import Modal from '../components/Modal'

const EMPTY_TASK = { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', assigneeId: '' }

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin, user } = useAuth()
  const [project, setProject] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [taskModal, setTaskModal] = useState(false)
  const [memberModal, setMemberModal] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [taskForm, setTaskForm] = useState(EMPTY_TASK)
  const [memberUserId, setMemberUserId] = useState('')
  const [memberRole, setMemberRole] = useState('MEMBER')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchProject = () => api.get(`/projects/${id}`).then(r => setProject(r.data)).catch(() => navigate('/projects'))
  const fetchUsers = () => api.get('/users').then(r => setUsers(r.data))

  useEffect(() => {
    Promise.all([fetchProject(), fetchUsers()]).finally(() => setLoading(false))
  }, [id])

  const openCreateTask = () => { setEditTask(null); setTaskForm(EMPTY_TASK); setError(''); setTaskModal(true) }
  const openEditTask = (task) => {
    setEditTask(task)
    setTaskForm({ title: task.title, description: task.description, status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '', assigneeId: task.assignee?._id || '' })
    setError(''); setTaskModal(true)
  }

  const handleTaskSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editTask) await api.put(`/tasks/${editTask._id}`, { ...taskForm, projectId: id })
      else await api.post('/tasks', { ...taskForm, projectId: id })
      setTaskModal(false); fetchProject()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save task') }
    finally { setSaving(false) }
  }

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return
    await api.delete(`/tasks/${taskId}`)
    fetchProject()
  }

  const handleStatusChange = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status })
    fetchProject()
  }

  const handleAddMember = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      await api.post(`/projects/${id}/members`, { userId: memberUserId, role: memberRole })
      setMemberModal(false); fetchProject()
    } catch (err) { setError(err.response?.data?.message || 'Failed to add member') }
    finally { setSaving(false) }
  }

  const handleRemoveMember = async (userId) => {
    if (!confirm('Remove this member?')) return
    await api.delete(`/projects/${id}/members/${userId}`)
    fetchProject()
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>
  if (!project) return null

  const memberIds = project.members.map(m => m.user._id)
  const nonMembers = users.filter(u => !memberIds.includes(u._id))

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')} style={{ marginBottom: 12 }}>← Back</button>
        <div className="page-header" style={{ marginBottom: 8 }}>
          <div>
            <h1 className="page-title">{project.name}</h1>
            {project.description && <p className="page-subtitle">{project.description}</p>}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {isAdmin && <button className="btn btn-secondary" onClick={() => { setError(''); setMemberModal(true) }}>+ Add Member</button>}
            <button className="btn btn-primary" onClick={openCreateTask}>+ Add Task</button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className={`badge ${project.status === 'ACTIVE' ? 'badge-active' : project.status === 'COMPLETED' ? 'badge-completed' : 'badge-onhold'}`}>
            {project.status}
          </span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>by {project.owner?.name}</span>
        </div>
      </div>

      {/* Members */}
      <div className="card mb-6">
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>👥 Team Members ({project.members.length})</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {project.members.map(m => (
            <div key={m.user._id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--glass)', border: '1px solid var(--border)', borderRadius: 100, padding: '6px 12px 6px 6px' }}>
              <div className="user-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                {m.user.name?.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{m.user.name}</span>
              <span className={`badge ${m.role === 'ADMIN' ? 'badge-admin' : 'badge-member'}`} style={{ padding: '1px 7px', fontSize: 10 }}>{m.role}</span>
              {isAdmin && m.user._id !== project.owner._id && (
                <button onClick={() => handleRemoveMember(m.user._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 13, padding: '0 2px' }} title="Remove">✕</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tasks */}
      <div>
        <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📋 Tasks ({project.tasks?.length || 0})</h2>
        {project.tasks?.length === 0 ? (
          <div className="empty-state" style={{ padding: 40 }}>
            <div className="empty-state-icon">✓</div>
            <p className="empty-state-title">No tasks yet</p>
            <p className="empty-state-text">Click "+ Add Task" to create the first task for this project</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {project.tasks.map(task => (
              <TaskCard key={task._id} task={task} onEdit={openEditTask} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}
      </div>

      {/* Task Modal */}
      {taskModal && (
        <Modal title={editTask ? 'Edit Task' : 'New Task'} onClose={() => setTaskModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setTaskModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleTaskSave} disabled={saving}>{saving ? 'Saving…' : editTask ? 'Update' : 'Create'}</button>
          </>}>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="Task title" autoFocus value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="Task description…" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input type="date" className="form-input" value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Assignee</label>
              <select className="form-select" value={taskForm.assigneeId} onChange={e => setTaskForm({ ...taskForm, assigneeId: e.target.value })}>
                <option value="">Unassigned</option>
                {project.members.map(m => (
                  <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
                ))}
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Member Modal */}
      {memberModal && (
        <Modal title="Add Member" onClose={() => setMemberModal(false)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setMemberModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAddMember} disabled={saving || !memberUserId}>{saving ? 'Adding…' : 'Add Member'}</button>
          </>}>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label className="form-label">Select User</label>
            <select className="form-select" value={memberUserId} onChange={e => setMemberUserId(e.target.value)}>
              <option value="">-- Choose a user --</option>
              {nonMembers.map(u => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-select" value={memberRole} onChange={e => setMemberRole(e.target.value)}>
              <option value="MEMBER">Member</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
        </Modal>
      )}
    </div>
  )
}
